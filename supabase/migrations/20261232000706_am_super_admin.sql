create or replace function public.am_super_admin() returns boolean language sql stable security definer set search_path to 'public' as $$
  select public.has_role(array['super_admin']::public.app_role[]) $$;
revoke execute on function public.am_super_admin() from public, anon;
grant execute on function public.am_super_admin() to authenticated;
