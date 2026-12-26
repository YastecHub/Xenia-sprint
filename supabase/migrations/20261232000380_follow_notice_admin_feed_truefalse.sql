-- New follower notification; super admin sees every feed entry (marked hidden) and private profiles.
create or replace function public._notify_follow() returns trigger language plpgsql security definer set search_path = public as $$
declare nm text;
begin
  if exists (select 1 from notifications where user_id = new.followee and actor_id = new.follower and kind = 'follow' and created_at > now() - interval '7 days') then return new; end if;
  select coalesce(username, display_name, 'Someone') into nm from profiles where id = new.follower;
  insert into notifications(user_id, kind, title, body, link, ref, actor_id)
    values (new.followee, 'follow', nm || ' is now following you', 'Your work is being noticed. Finish a lesson today and set the pace.', '/u/' || (select username from profiles where id = new.follower), gen_random_uuid()::text, new.follower);
  return new;
end $$;
drop trigger if exists notify_follow on public.follows;
create trigger notify_follow after insert on public.follows for each row execute function public._notify_follow();
-- friend_feed() and person_profile() were patched in place to use public._is_super().

-- True/false questions were rewritten from "Question? Answer: X. note. True or false?" to
-- 'True or false: the answer to “Question” is “X”.' Original stems are kept in public._stem_backup (run directly, in batches).
create table if not exists public._stem_backup (id uuid primary key, stem text not null);
alter table public._stem_backup enable row level security;
revoke all on public._stem_backup from anon, authenticated;
