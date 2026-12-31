-- Speed only: who can see what does not change.
-- 1. "Is this person staff?" is worked out once per request instead of once per row.
alter policy courses_read on public.courses using (status = 'published' or (select public.is_staff()));
alter policy modules_read on public.modules using ((status = 'published' and exists (select 1 from public.courses c where c.id = course_id)) or (select public.is_staff()));
alter policy lessons_read on public.lessons using ((status = 'published' and exists (select 1 from public.modules m where m.id = module_id)) or (select public.is_staff()));
alter policy sections_read on public.lesson_sections using ((status = 'published' and exists (select 1 from public.lessons l where l.id = lesson_id)) or (select public.is_staff()));

-- 2. Every slide picture or file asks "does a lesson this person can open list this slide?". That used to read every section.
create index if not exists lesson_sections_slides_gin on public.lesson_sections using gin (slides jsonb_path_ops);

-- Row rules stop the index being used directly, so the matching sections are found first (ids only)...
create or replace function public._slide_sections(p_slide jsonb) returns uuid[] language sql stable security definer set search_path to 'public' as $$
  select coalesce(array_agg(id), '{}') from lesson_sections where slides @> jsonb_build_array(p_slide) $$;
-- ...and this one runs as the learner, so the usual row rules still decide.
create or replace function public.slide_visible(p_slide jsonb) returns boolean language sql stable security invoker set search_path to 'public' as $$
  select exists (select 1 from lesson_sections where id = any ((select _slide_sections(p_slide))::uuid[])) $$;
revoke all on function public._slide_sections(jsonb), public.slide_visible(jsonb) from public, anon;
grant execute on function public._slide_sections(jsonb), public.slide_visible(jsonb) to authenticated;
