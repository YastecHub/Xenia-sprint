-- Applied via MCP: each video pays its 5 XP at 80% watched, outside the 15 XP daily study cap (once per video).
create or replace function public._library_xp() returns trigger language plpgsql security definer set search_path to 'public' as $function$
declare v_course uuid; v_amt int; v_reason text; v_capped boolean := true;
begin
  if new.item_key like 'video-%' then v_amt := 5; v_reason := 'video_done'; v_capped := false;
  elsif new.item_key like 'slides-%' and new.item_key not like 'slides-bk-%' then v_amt := 3; v_reason := 'slides_done';
  else return new; end if;
  if new.created_at >= now() - interval '1 minute' then perform public._study_touch(new.user_id); end if;
  select course_id into v_course from public.modules where code = new.module_code limit 1;
  perform public._study_award(new.user_id, v_course, v_amt, v_reason, null, 'lib:' || new.user_id || ':' || new.item_key, now(), v_capped);
  return new;
end $function$;
