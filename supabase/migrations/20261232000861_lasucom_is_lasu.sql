-- LASUCOM is LASU's college of medicine: however it is typed, it is saved as LASU.
create or replace function public.normalise_school() returns trigger language plpgsql set search_path to 'public' as $$
begin
  if new.school ~* 'lasucom|lagos state.*college of medicine' then new.school := 'Lagos State University (LASU)'; end if;
  return new;
end $$;
revoke all on function public.normalise_school() from public, anon, authenticated;
drop trigger if exists normalise_school on public.profiles;
create trigger normalise_school before insert or update of school on public.profiles for each row execute function public.normalise_school();
update public.profiles set school = school where school ~* 'lasucom|lagos state.*college of medicine';
