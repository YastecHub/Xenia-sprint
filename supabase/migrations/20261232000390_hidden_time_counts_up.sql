-- The 3-day limit on hiding from the general leaderboard is real time spent hidden (72 hours a month), not calendar days.
create or replace function public._hidden_seconds(p_user uuid, p_lo timestamptz, p_hi timestamptz) returns bigint language sql stable security definer set search_path to 'public' as $$
  select coalesce(sum(greatest(extract(epoch from (least(coalesce(h.shown_at, now()), p_hi, now()) - greatest(h.hidden_at, p_lo))), 0)), 0)::bigint
  from board_hidden h where h.user_id = p_user $$;
revoke all on function public._hidden_seconds(uuid, timestamptz, timestamptz) from public, anon, authenticated;

create or replace function public.my_hidden_time() returns jsonb language sql stable security definer set search_path to 'public' as $$
  select jsonb_build_object('seconds', public._hidden_seconds(auth.uid(),
      date_trunc('month', now() at time zone 'Africa/Lagos') at time zone 'Africa/Lagos',
      (date_trunc('month', now() at time zone 'Africa/Lagos') + interval '1 month') at time zone 'Africa/Lagos'),
    'max', 259200, 'hidden', coalesce((select not coalesce(show_on_general, true) from profiles where id = auth.uid()), false)) $$;
revoke all on function public.my_hidden_time() from public, anon;
grant execute on function public.my_hidden_time() to authenticated;

insert into public.board_hidden(user_id) select p.id from public.profiles p
  where not coalesce(p.show_on_general, true) and not exists (select 1 from public.board_hidden h where h.user_id = p.id and h.shown_at is null);

do $$
declare d text := pg_get_functiondef('public._award_month(date)'::regprocedure);
begin
  execute replace(d, 'public._hidden_days(r.user_id, lo, hi) <= 3', 'public._hidden_seconds(r.user_id, lo, hi) <= 259200');
end $$;
