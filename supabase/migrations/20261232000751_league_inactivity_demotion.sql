-- Inactive players drop a league. Stay line per week: Silver 50, then +25 per league, max 250. Promotion also needs an active week.
create or replace function public.league_demote_line(t integer) returns integer language sql immutable as $$ select case when t <= 0 then 0 else least(250, 50 + 25 * (t - 1)) end $$;

create or replace function public.league_settle() returns void language plpgsql security definer set search_path = public as $$
declare w timestamptz := public.week_start() - interval '7 days';
begin
  insert into league_weeks(week) values (w) on conflict do nothing;
  if not found then return; end if;
  with e as (
    select s.user_id, s.tier, coalesce((select p.track from profiles p where p.id = s.user_id), 'mbbs') track,
      coalesce((select sum(x.amount) from xp_events x where x.user_id = s.user_id and x.track = (select coalesce(p.track,'mbbs') from profiles p where p.id = s.user_id)), 0)::int total,
      coalesce((select sum(x.amount) from xp_events x where x.user_id = s.user_id and x.track = (select coalesce(p.track,'mbbs') from profiles p where p.id = s.user_id) and x.created_at >= w and x.created_at < w + interval '7 days'), 0)::int xp
    from league_state s where s.joined_week <= w),
  r as (select e.*, rank() over (partition by tier, track order by xp desc) rk, count(*) over (partition by tier, track) n from e),
  d as (select r.*, case
      when tier < 9 and total >= public.league_target(tier) and xp >= public.league_demote_line(tier + 1) then 'promoted'
      when tier > 0 and xp < public.league_demote_line(tier) then 'demoted'
      else 'stayed' end res from r)
  update league_state s set tier = s.tier + case d.res when 'promoted' then 1 when 'demoted' then -1 else 0 end,
    last_week = w, last_xp = d.xp, last_rank = d.rk, last_size = d.n, last_from = d.tier, last_result = d.res
  from d where d.user_id = s.user_id;
end $$;

create or replace function public.league_me() returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); st league_state; ws timestamptz := public.week_start(); tx int; wx int; rk int; n int;
begin
  if uid is null then return null; end if;
  perform public.league_enrol(uid);
  perform public.league_settle();
  select * into st from league_state where user_id = uid;
  select coalesce(sum(amount),0), coalesce(sum(amount) filter (where created_at >= ws),0) into tx, wx from xp_events where user_id = uid and track = public.my_track();
  select count(*) filter (where x > tx) + 1, count(*) into rk, n from (
    select coalesce((select sum(a.amount) from xp_events a where a.user_id = s.user_id and a.track = p.track), 0) x from league_state s join profiles p on p.id = s.user_id where s.tier = st.tier and coalesce(p.track,'mbbs') = public.my_track()) q;
  return jsonb_build_object('tier', st.tier, 'xp', tx, 'week_xp', wx, 'target', public.league_target(st.tier), 'demote_line', public.league_demote_line(st.tier), 'rank', rk, 'size', n, 'ends_at', ws + interval '7 days',
    'last', case when st.last_result is null then null else jsonb_build_object('result', st.last_result, 'from', st.last_from, 'xp', st.last_xp, 'rank', st.last_rank, 'size', st.last_size, 'week', st.last_week) end);
end $$;
