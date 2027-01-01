-- Staff can sit a mock exam on JAMB drafts before they are published, the same way they can already open the draft lessons.
-- Learners are unchanged: they only ever get published questions.
create or replace function public._cbt_drafts(p_module uuid) returns boolean language sql stable security definer set search_path to 'public' as $$
  select public._preview() or (public.is_staff() and exists (select 1 from modules m join courses c on c.id = m.course_id where m.id = p_module and c.track = 'jamb'))
$$;
revoke all on function public._cbt_drafts(uuid) from public, anon, authenticated;
do $do$
declare f record; d text;
begin
  for f in select oid, proname from pg_proc where pronamespace = 'public'::regnamespace and proname in ('_cbt_ok', 'cbt_paper', 'cbt_mark', 'cbt_record') loop
    d := replace(pg_get_functiondef(f.oid), 'public._preview()', 'public._cbt_drafts(p_module)');
    execute d;
  end loop;
end $do$;
