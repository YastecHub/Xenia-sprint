-- Super admin only: who has an active paid plan, so the leaderboards can tag them.
create or replace function public.paid_plans() returns jsonb language sql stable security definer set search_path to 'public' as $$
  select case when public.has_role(array['super_admin']::public.app_role[]) then
    coalesce((select jsonb_agg(jsonb_build_object('username', p.username, 'name', p.display_name, 'plan', s.plan, 'until', s.period_end))
              from subscriptions s join profiles p on p.id = s.user_id where s.period_end > now()), '[]'::jsonb)
  else '[]'::jsonb end $$;
revoke execute on function public.paid_plans() from public, anon;
grant execute on function public.paid_plans() to authenticated;

-- Later: every learner, with the plan if paid and when they were last online (pings, devices, sign-in). Super admin only.
create or replace function public.paid_plans() returns jsonb language sql stable security definer set search_path to 'public' as $$
  select case when public.has_role(array['super_admin']::public.app_role[]) then
    coalesce((select jsonb_agg(jsonb_build_object('username', p.username, 'name', p.display_name,
        'plan', case when s.period_end > now() then s.plan end, 'until', case when s.period_end > now() then s.period_end end, 'seen', ls.t))
      from profiles p
      left join subscriptions s on s.user_id = p.id
      left join lateral (select greatest(
          (select max(last_ping) from usage_minutes m where m.user_id = p.id),
          (select max(last_ping) from usage_area ua where ua.user_id = p.id),
          (select max(last_seen) from user_devices d where d.user_id = p.id),
          (select last_sign_in_at from auth.users u where u.id = p.id)) t) ls on true), '[]'::jsonb)
  else '[]'::jsonb end $$;
