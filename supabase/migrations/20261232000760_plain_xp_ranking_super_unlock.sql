-- 1. One score for every board: plain XP. Accuracy and speed stay visible but no longer change the ranking.
create or replace function public._ranks(p_lo timestamptz, p_hi timestamptz) returns table(user_id uuid, xp integer, answered integer, accuracy numeric, secs numeric, score numeric)
language sql stable security definer set search_path = public as $$
  with x as (select e.user_id, sum(e.amount)::int xp from xp_events e join profiles me on me.id = e.user_id and coalesce(me.track,'mbbs') = e.track where e.created_at >= p_lo and e.created_at < p_hi group by 1 having sum(e.amount) > 0),
  f as (select distinct on (l.user_id, l.question_id) l.user_id, l.correct, l.created_at, least(l.ms, q.time_limit * 1000)::numeric ms, q.time_limit * 1000 lim
          from answer_log l join questions q on q.id = l.question_id where l.user_id in (select x.user_id from x) order by l.user_id, l.question_id, l.id),
  a as (select f.user_id, count(*)::int n, avg(f.correct::int) acc, avg(f.ms) / 1000 secs
          from f where f.created_at >= p_lo and f.created_at < p_hi group by 1)
  select x.user_id, x.xp, coalesce(a.n, 0), round(a.acc * 100), round(a.secs, 1), x.xp::numeric
  from x left join a on a.user_id = x.user_id $$;

-- 2. The super admin can open and test every lesson without enrolling or finishing the one before.
create or replace function public._learner_course(p_uid uuid, p_lesson uuid) returns uuid language plpgsql security definer set search_path = public as $$
declare v_course uuid; v_pre uuid; v_super boolean := public._is_super();
begin
  if p_uid is null then raise exception 'not signed in'; end if;
  if not exists (select 1 from public.profiles where id = p_uid and status = 'active') then
    raise exception 'account is not active';
  end if;
  select c.id, l.prerequisite_lesson_id into v_course, v_pre
  from public.lessons l join public.modules m on m.id = l.module_id join public.courses c on c.id = m.course_id
  where l.id = p_lesson and (l.status = 'published' or public._preview()) and (m.status = 'published' or public._preview()) and (c.status = 'published' or public._preview());
  if v_course is null then
    if public.is_admin() then
      select c.id into v_course from public.lessons l join public.modules m on m.id = l.module_id join public.courses c on c.id = m.course_id
      where l.id = p_lesson and l.status in ('draft','published');
      if v_course is not null then return v_course; end if;
    end if;
    raise exception 'lesson not available';
  end if;
  if v_super then return v_course; end if;
  if not exists (select 1 from public.course_enrollments where user_id = p_uid and course_id = v_course) then
    raise exception 'enrol in this course first';
  end if;
  if v_pre is not null and not exists (select 1 from public.lesson_progress where user_id = p_uid and lesson_id = v_pre) then
    raise exception 'complete the previous lesson first';
  end if;
  if not public._has_access(p_uid) and not p_lesson = any(public.free_lessons()) then
    raise sqlstate 'PT402' using message = 'A plan is needed to open this lesson.';
  end if;
  return v_course;
end $$;
