-- Fast question loader for the lesson page. Reading 200 questions with their options through row level security
-- took longer than the database timeout for students, so the app saw a lesson with no quiz.
-- This function checks access once and then reads the rows directly. Same access rules as the policies.
create or replace function public.lesson_pool(p_lesson uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); ok boolean; res jsonb;
begin
  if uid is null then return '[]'::jsonb; end if;
  select exists (
    select 1 from lessons l join modules m on m.id = l.module_id join courses c on c.id = m.course_id
    where l.id = p_lesson
      and (is_staff()
        or (l.status = 'published' and m.status = 'published' and c.status = 'published'
            and public._has_access(uid)
            and (c.track = my_track()
              or (my_track() <> '100l' and exists (select 1 from course_enrollments e join tracks t on t.id = c.track where e.course_id = c.id and e.user_id = uid and t.open))))
        or (_preview() and c.track = '100l'))
  ) into ok;
  if not ok then return '[]'::jsonb; end if;
  select coalesce(jsonb_agg(jsonb_build_object('id', q.id, 'stem', q.stem, 'image', q.image, 'position', q.position, 'section_id', q.section_id, 'kind', q.kind, 'qtype', q.qtype, 'payload', q.payload, 'model3d', q.model3d, 'time_limit', q.time_limit,
      'question_options', (select coalesce(jsonb_agg(jsonb_build_object('id', o.id, 'text', o.text, 'position', o.position) order by o.position), '[]'::jsonb) from question_options o where o.question_id = q.id)) order by q.position), '[]'::jsonb)
    into res
    from questions q
    where q.lesson_id = p_lesson and q.status <> 'archived' and (q.status = 'published' or is_staff() or _preview());
  return res;
end $$;
revoke all on function public.lesson_pool(uuid) from public, anon;
grant execute on function public.lesson_pool(uuid) to authenticated;
