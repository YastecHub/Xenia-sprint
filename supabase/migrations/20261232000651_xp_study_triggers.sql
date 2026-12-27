create or replace function public._section_xp() returns trigger language plpgsql security definer set search_path = public as $$
declare v_course uuid;
begin
  select m.course_id into v_course from public.lesson_sections s join public.lessons l on l.id = s.lesson_id join public.modules m on m.id = l.module_id where s.id = new.section_id;
  perform public._study_award(new.user_id, v_course, 3, 'section_done', new.section_id, 'section:' || new.user_id || ':' || new.section_id);
  return new;
end $$;
drop trigger if exists section_xp on public.section_progress;
create trigger section_xp after insert on public.section_progress for each row execute function public._section_xp();

create or replace function public._library_xp() returns trigger language plpgsql security definer set search_path = public as $$
declare v_course uuid; v_amt int; v_reason text;
begin
  if new.item_key like 'video-%' then v_amt := 5; v_reason := 'video_done';
  elsif new.item_key like 'slides-%' and new.item_key not like 'slides-bk-%' then v_amt := 3; v_reason := 'slides_done';
  else return new; end if;
  select course_id into v_course from public.modules where code = new.module_code limit 1;
  perform public._study_award(new.user_id, v_course, v_amt, v_reason, null, 'lib:' || new.user_id || ':' || new.item_key);
  return new;
end $$;
drop trigger if exists library_xp on public.library_progress;
create trigger library_xp after insert on public.library_progress for each row execute function public._library_xp();
