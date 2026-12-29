-- Leagues follow total XP, which never resets. Each weekly check moves you up one league if your total has reached the line (league_target).
-- Nobody drops a league. league_me returns xp (total) and keeps week_xp as the same number for older clients.
create or replace function public.league_settle() returns void language plpgsql security definer set search_path = public as $$
declare w timestamptz := public.week_start() - interval '7 days';
begin
  insert into league_weeks(week) values (w) on conflict do nothing;
  if not found then return; end if;
  with e as (
    select s.user_id, s.tier, coalesce((select p.track from profiles p where p.id = s.user_id), 'mbbs') track,
      coalesce((select sum(x.amount) from xp_events x where x.user_id = s.user_id and x.track = (select coalesce(p.track,'mbbs') from profiles p where p.id = s.user_id)), 0)::int xp
    from league_state s where s.joined_week <= w),
  r as (select e.*, rank() over (partition by tier, track order by xp desc) rk, count(*) over (partition by tier, track) n from e),
  d as (select r.*, case when tier < 9 and xp >= public.league_target(tier) then 'promoted' else 'stayed' end res from r)
  update league_state s set tier = s.tier + case d.res when 'promoted' then 1 else 0 end,
    last_week = w, last_xp = d.xp, last_rank = d.rk, last_size = d.n, last_from = d.tier, last_result = d.res
  from d where d.user_id = s.user_id;
end $$;

create or replace function public.league_me() returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); st league_state; ws timestamptz := public.week_start(); wx int; rk int; n int;
begin
  if uid is null then return null; end if;
  perform public.league_enrol(uid);
  perform public.league_settle();
  select * into st from league_state where user_id = uid;
  select coalesce(sum(amount),0) into wx from xp_events where user_id = uid and track = public.my_track();
  select count(*) filter (where x > wx) + 1, count(*) into rk, n from (
    select coalesce((select sum(a.amount) from xp_events a where a.user_id = s.user_id and a.track = p.track), 0) x from league_state s join profiles p on p.id = s.user_id where s.tier = st.tier and coalesce(p.track,'mbbs') = public.my_track()) q;
  return jsonb_build_object('tier', st.tier, 'xp', wx, 'week_xp', wx, 'target', public.league_target(st.tier), 'demote_line', 0, 'rank', rk, 'size', n, 'ends_at', ws + interval '7 days',
    'last', case when st.last_result is null then null else jsonb_build_object('result', st.last_result, 'from', st.last_from, 'xp', st.last_xp, 'rank', st.last_rank, 'size', st.last_size, 'week', st.last_week) end);
end $$;

create or replace function public.league_board() returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); t int;
begin
  if uid is null then return '[]'::jsonb; end if;
  perform public.league_enrol(p.id) from profiles p where not exists (select 1 from league_state s where s.user_id = p.id);
  perform public.league_enrol(uid);
  select tier into t from league_state where user_id = uid;
  return coalesce((select jsonb_agg(jsonb_build_object('rank', rk, 'name', display_name, 'username', username, 'avatar', avatar, 'xp', xp, 'is_me', is_me, 'hidden', hidden, 'status', mood, 'school', school) order by rk)
    from (select row_number() over (order by xp desc, display_name) rk, * from (
      select p.display_name, p.username, p.avatar, p.mood, s.user_id = uid is_me, (public._is_super() and not coalesce(p.show_on_general, true)) hidden, case when p.show_school then p.school end school,
        coalesce((select sum(a.amount) from xp_events a where a.user_id = s.user_id and a.track = p.track), 0)::int xp
      from league_state s join profiles p on p.id = s.user_id
      where s.tier = t and coalesce(p.track,'mbbs') = public.my_track() and ((s.user_id = uid or coalesce(p.show_on_general, true) or public._is_super()) and (p.display_name !~ '^Scholar-[0-9a-f]{5}$' or s.user_id = uid))) q) r), '[]'::jsonb);
end $$;
