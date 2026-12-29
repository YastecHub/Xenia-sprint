-- Applied via MCP: no daily XP caps (app_settings daily_cap 0; study 15, cards 10, practice 20 and the lobby daily 100 removed),
-- and a mock exam pays 5 to 10 XP once per attempt through award_exam.
update app_settings set xp_rules = jsonb_set(xp_rules, '{daily_cap}', '0'::jsonb);
-- _study_award: "if p_capped then" became "if false then"; award_study: v_cap 10 and 20 became 1000000; lobby_settle: 100 - ux became 1000000 - ux.
create or replace function public.award_exam(p_module uuid, p_n int, p_good int) returns int language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); v_amt int; n int; v_course uuid;
begin
  if uid is null or p_n is null or p_n < 10 or p_good < 0 or p_good > p_n or not public._cbt_ok(p_module) then return 0; end if;
  v_amt := case when p_good * 100 >= p_n * 80 then 10 when p_good * 100 >= p_n * 60 then 8 else 5 end;
  select m.course_id into v_course from modules m where m.id = p_module;
  insert into xp_events (user_id, course_id, amount, reason, source_type, idempotency_key)
  values (uid, v_course, v_amt, 'exam_done', 'exam', 'exam:' || uid || ':' || p_module || ':' || floor(extract(epoch from now()) / 600)::bigint)
  on conflict (idempotency_key) do nothing;
  get diagnostics n = row_count;
  return case when n = 1 then v_amt else 0 end;
end $function$;
grant execute on function public.award_exam(uuid, int, int) to authenticated;
