-- What a class invite link may show: only for a live code, and only the class name, picture, school and size.
create or replace function public.class_peek(p_code text) returns jsonb language sql stable security definer set search_path to 'public' as $$
  select jsonb_build_object('name', left(c.name, 60), 'avatar', c.avatar, 'school', c.school, 'members', (select count(*) from class_members m where m.cohort_id = c.id))
  from invite_codes i join cohorts c on c.id = i.cohort_id
  where i.code = upper(trim(p_code)) and i.active and (i.expires_at is null or i.expires_at > now()) and (i.max_uses is null or i.uses < i.max_uses) limit 1 $$;
revoke all on function public.class_peek(text) from public;
grant execute on function public.class_peek(text) to anon, authenticated;
