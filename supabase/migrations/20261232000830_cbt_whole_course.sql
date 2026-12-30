-- Medicine exam mode draws from every module of the subject (anatomy, physiology, biochemistry), from any direction.
create or replace function public.cbt_paper_c(p_module uuid, p_count integer) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare cid uuid;
begin
  if auth.uid() is null then raise exception 'sign in first'; end if;
  if not public._cbt_ok(p_module) then return '[]'::jsonb; end if;
  select course_id into cid from modules where id = p_module;
  return coalesce((select jsonb_agg(jsonb_build_object('id', q.id, 'stem', q.stem,
      'options', (select jsonb_agg(jsonb_build_object('id', o.id, 'text', o.text) order by random()) from question_options o where o.question_id = q.id)))
    from (select q.id, q.stem from questions q join lessons l on l.id = q.lesson_id join modules m on m.id = l.module_id
      where m.course_id = cid and m.status = 'published' and (l.status = 'published' or public._preview()) and (q.status = 'published' or public._preview()) and q.qtype = 'mcq' and q.image is null and q.model3d is null
        and not exists (select 1 from _content_hidden h where h.kind = 'question' and h.id = q.id)
      order by random() limit least(greatest(coalesce(p_count, 20), 5), 60)) q), '[]'::jsonb);
end $$;
create or replace function public.cbt_mark_c(p_module uuid, p_answers jsonb) returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare cid uuid;
begin
  if auth.uid() is null or not public._cbt_ok(p_module) then raise exception 'not available'; end if;
  select course_id into cid from modules where id = p_module;
  return coalesce((select jsonb_agg(jsonb_build_object('id', q.id, 'correct', a.correct_option_id, 'why', a.explanation))
    from jsonb_object_keys(p_answers) k join questions q on q.id = k::uuid join lessons l on l.id = q.lesson_id join modules m on m.id = l.module_id and m.course_id = cid
      join question_answers a on a.question_id = q.id where (q.status = 'published' or public._preview())), '[]'::jsonb);
end $$;
grant execute on function public.cbt_paper_c(uuid, integer), public.cbt_mark_c(uuid, jsonb) to authenticated;
