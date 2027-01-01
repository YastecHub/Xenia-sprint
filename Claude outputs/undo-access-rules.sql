-- UNDO for 20261232000870_access_rules_once_per_request.sql. Only run this if something goes wrong.
-- It puts back the exact rules that were live on 31 December 2026.
begin;
alter policy modules_track on public.modules using (exists (select 1 from public.courses c where c.id = modules.course_id));
alter policy modules_read on public.modules using ((status = 'published' and exists (select 1 from public.courses c where c.id = modules.course_id)) or (select public.is_staff()));
alter policy modules_preview on public.modules using ((select public._preview()) and exists (select 1 from public.courses c where c.id = modules.course_id and c.track = '100l'));
alter policy lessons_track on public.lessons using (exists (select 1 from public.modules m where m.id = lessons.module_id));
alter policy lessons_read on public.lessons using ((status = 'published' and exists (select 1 from public.modules m where m.id = lessons.module_id)) or (select public.is_staff()));
alter policy lessons_preview on public.lessons using ((select public._preview()) and exists (select 1 from public.modules m where m.id = lessons.module_id));
alter policy sections_track on public.lesson_sections using (exists (select 1 from public.lessons l where l.id = lesson_sections.lesson_id));
alter policy sections_read on public.lesson_sections using ((status = 'published' and exists (select 1 from public.lessons l where l.id = lesson_sections.lesson_id)) or (select public.is_staff()));
alter policy sections_preview on public.lesson_sections using ((select public._preview()) and exists (select 1 from public.lessons l where l.id = lesson_sections.lesson_id));
alter policy questions_track on public.questions using (exists (select 1 from public.lessons l where l.id = questions.lesson_id));
alter policy questions_read on public.questions using ((status = 'published' and exists (select 1 from public.lessons l where l.id = questions.lesson_id)) or public.is_staff());
alter policy questions_preview on public.questions using ((select public._preview()) and exists (select 1 from public.lessons l where l.id = questions.lesson_id));
alter policy flashcards_track on public.flashcards using (exists (select 1 from public.lessons l where l.id = flashcards.lesson_id));
alter policy flashcards_read on public.flashcards using (exists (select 1 from public.lessons l where l.id = flashcards.lesson_id and (l.status = 'published' or public.is_staff())));
alter policy flashcards_preview on public.flashcards using ((select public._preview()) and exists (select 1 from public.lessons l where l.id = flashcards.lesson_id));
drop function public._visible_lessons(), public._visible_modules(), public._visible_courses();
commit;
