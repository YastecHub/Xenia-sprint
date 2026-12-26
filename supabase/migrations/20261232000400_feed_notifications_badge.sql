-- Followers are told when someone they follow finishes a lesson or earns a badge (at most once per person every 3 hours).
create or replace function public._notify_feed() returns trigger language plpgsql security definer set search_path = public as $$
declare p profiles; nm text; what text;
begin
  begin
    select * into p from profiles where id = new.user_id;
    if p.id is null or not coalesce(p.show_on_leaderboards, true) or not coalesce(p.share_feed, true) then return new; end if;
    nm := coalesce(p.username, p.display_name, 'Someone');
    if tg_table_name = 'lesson_progress' then
      select 'finished ' || title into what from lessons where id = new.lesson_id;
    else
      select 'earned the ' || name || ' badge' into what from achievements where code = new.code;
    end if;
    insert into notifications(user_id, kind, title, body, link, ref, actor_id)
      select f.follower, 'feed', nm || ' ' || coalesce(what, 'has news'), 'See it on your feed and cheer them on.', '/friends', gen_random_uuid()::text, p.id
      from follows f where f.followee = p.id
        and not exists (select 1 from notifications n where n.user_id = f.follower and n.actor_id = p.id and n.kind = 'feed' and n.created_at > now() - interval '3 hours');
  exception when others then null;
  end;
  return new;
end $$;
drop trigger if exists notify_feed on public.lesson_progress;
create trigger notify_feed after insert on public.lesson_progress for each row execute function public._notify_feed();
drop trigger if exists notify_feed on public.user_achievements;
create trigger notify_feed after insert on public.user_achievements for each row execute function public._notify_feed();

create table if not exists public.feed_seen (user_id uuid primary key references public.profiles(id) on delete cascade, seen_at timestamptz not null default now());
alter table public.feed_seen enable row level security;
revoke all on public.feed_seen from anon, authenticated;

create or replace function public.my_feed_new() returns int language sql stable security definer set search_path = public as $$
  with s as (select coalesce((select seen_at from feed_seen where user_id = auth.uid()), now() - interval '1 day') t, public._is_super() su),
  who as (select p.id from profiles p, s where p.id <> auth.uid() and (s.su or (coalesce(p.show_on_leaderboards, true) and coalesce(p.share_feed, true)
      and exists (select 1 from follows f where f.follower = auth.uid() and f.followee = p.id))))
  select case when auth.uid() is null then 0 else least(100,
      (select count(*) from lesson_progress l, s where l.user_id in (select id from who) and l.completed_at > s.t)
    + (select count(*) from user_achievements a, s where a.user_id in (select id from who) and a.earned_at > s.t))::int end $$;
create or replace function public.mark_feed_seen() returns void language sql security definer set search_path = public as $$
  insert into feed_seen(user_id, seen_at) select auth.uid(), now() where auth.uid() is not null on conflict (user_id) do update set seen_at = now() $$;
revoke all on function public.my_feed_new(), public.mark_feed_seen() from public, anon;
grant execute on function public.my_feed_new(), public.mark_feed_seen() to authenticated;
-- friend_feed() was patched in place to respect profiles.share_feed.
