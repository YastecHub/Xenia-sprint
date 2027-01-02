-- Staff must see a reported question whatever course they study (course rules hid it as "removed").
create or replace function public.admin_question_reports()
returns jsonb language sql stable security definer set search_path = public as $$
  select case when public.has_role(array['moderator','admin','super_admin']::public.app_role[]) then coalesce(jsonb_agg(jsonb_build_object(
    'id', r.id, 'reason', r.reason, 'at', r.created_at, 'stem', q.stem, 'status', q.status, 'lesson_id', l.id, 'lesson', l.title, 'module', m.code,
    'explanation', a.explanation,
    'options', (select jsonb_agg(jsonb_build_object('text', o.text, 'correct', o.id = a.correct_option_id) order by o.position) from question_options o where o.question_id = q.id)
  ) order by r.created_at desc), '[]'::jsonb) else '[]'::jsonb end
  from (select * from reports where not resolved order by created_at desc limit 100) r
  left join questions q on q.id = r.question_id
  left join question_answers a on a.question_id = q.id
  left join lessons l on l.id = coalesce(q.lesson_id, r.lesson_id)
  left join modules m on m.id = l.module_id
$$;
revoke all on function public.admin_question_reports() from public, anon;
grant execute on function public.admin_question_reports() to authenticated;
