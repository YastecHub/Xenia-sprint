-- Super admin only: who has an active paid plan, so the leaderboards can tag them.
create or replace function public.paid_plans() returns jsonb language sql stable security definer set search_path to 'public' as $$
  select case when public.has_role(array['super_admin']::public.app_role[]) then
    coalesce((select jsonb_agg(jsonb_build_object('username', p.username, 'name', p.display_name, 'plan', s.plan, 'until', s.period_end))
              from subscriptions s join profiles p on p.id = s.user_id where s.period_end > now()), '[]'::jsonb)
  else '[]'::jsonb end $$;
revoke execute on function public.paid_plans() from public, anon;
grant execute on function public.paid_plans() to authenticated;
