-- Speed only: who can see what does not change.
-- The rules on lessons, sections, questions and flashcards were nested: a section asked its lesson, which asked its module,
-- which asked its course, which asked the learner's level. The database had to plan and run that whole chain again and again.
-- Now each request works out the learner's list once, and every row is checked against that list.

create or replace function public._visible_courses() returns setof uuid language sql stable security definer set search_path to 'public' as $$
  select c.id from courses c
  where (c.status = 'published' or (select is_staff()))
    and (c.track = (select my_track())
      or exists (select 1 from course_enrollments e join tracks t on t.id = c.track
                 where e.course_id = c.id and e.user_id = (select auth.uid()) and e.picked and t.open)) $$;

create or replace function public._visible_modules() returns setof uuid language sql stable security definer set search_path to 'public' as $$
  select m.id from modules m join courses c on c.id = m.course_id
  where c.id in (select _visible_courses())
    and (m.status = 'published' or (select is_staff()) or ((select _preview()) and c.track = '100l')) $$;

create or replace function public._visible_lessons() returns setof uuid language sql stable security definer set search_path to 'public' as $$
  select l.id from lessons l
  where l.module_id in (select _visible_modules())
    and (l.status = 'published' or (select is_staff()) or (select _preview())) $$;

revoke all on function public._visible_courses(), public._visible_modules(), public._visible_lessons() from public, anon;
grant execute on function public._visible_courses(), public._visible_modules(), public._visible_lessons() to authenticated;

-- The *_track rules are restrictive, so the parent must always be visible, whichever other rule lets the row through.
-- They check the parent and not the row itself, so staff can still add a row and read it back in one step.
alter policy modules_track on public.modules using (course_id in (select public._visible_courses()));
alter policy modules_read on public.modules using (status = 'published' or (select public.is_staff()));
alter policy modules_preview on public.modules using ((select public._preview()) and course_id in (select c.id from public.courses c where c.track = '100l'));

alter policy lessons_track on public.lessons using (module_id in (select public._visible_modules()));
alter policy lessons_read on public.lessons using (status = 'published' or (select public.is_staff()));
alter policy lessons_preview on public.lessons using ((select public._preview()));

alter policy sections_track on public.lesson_sections using (lesson_id in (select public._visible_lessons()));
alter policy sections_read on public.lesson_sections using (status = 'published' or (select public.is_staff()));
alter policy sections_preview on public.lesson_sections using ((select public._preview()));

alter policy questions_track on public.questions using (lesson_id in (select public._visible_lessons()));
alter policy questions_read on public.questions using (status = 'published' or (select public.is_staff()));
alter policy questions_preview on public.questions using ((select public._preview()));

-- A flashcard has no status of its own: it shows when its lesson does.
alter policy flashcards_track on public.flashcards using (lesson_id in (select public._visible_lessons()));
alter policy flashcards_read on public.flashcards using (lesson_id in (select public._visible_lessons()));
alter policy flashcards_preview on public.flashcards using ((select public._preview()));
