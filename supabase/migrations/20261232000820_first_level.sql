-- A new account picks its level during sign-up. That first choice is free: it does not use up one of the two monthly changes.
create or replace function public.set_first_level(p_track text) returns text language plpgsql security definer set search_path to 'public' as $$
begin
  if auth.uid() is null then raise exception 'sign in first'; end if;
  if exists (select 1 from profiles where id = auth.uid() and onboarded) then raise exception 'use set_track after sign-up'; end if;
  if not exists (select 1 from tracks where id = p_track and (open or public.is_admin() or exists (select 1 from track_access a where a.user_id = auth.uid() and a.track = p_track))) then raise exception 'not available yet'; end if;
  update profiles set track = p_track where id = auth.uid();
  update student_records set level = case p_track when '100l' then '100' when 'jupeb' then 'jupeb' else '200' end where user_id = auth.uid();
  return p_track;
end $$;
grant execute on function public.set_first_level(text) to authenticated;
