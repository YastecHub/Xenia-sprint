create or replace function public.jump_to_lesson(p_target uuid, p_good integer, p_total integer) returns jsonb language plpgsql security definer set search_path to 'public' as $fn$
declare uid uuid := auth.uid(); mid uuid; pos int; n int := 0;
begin
  if uid is null then raise exception 'not signed in'; end if;
  select module_id, position into mid, pos from lessons where id = p_target;
  if mid is null then return jsonb_build_object('passed', false, 'why', 'unknown lesson'); end if;
  if p_total < 50 or p_good < 0 or p_good > p_total or (p_total - p_good) > 2 then return jsonb_build_object('passed', false); end if;
  insert into lesson_progress(user_id, lesson_id) select uid, l.id from lessons l where l.module_id = mid and l.position < pos on conflict do nothing;
  get diagnostics n = row_count;
  return jsonb_build_object('passed', true, 'skipped', n);
end $fn$;
