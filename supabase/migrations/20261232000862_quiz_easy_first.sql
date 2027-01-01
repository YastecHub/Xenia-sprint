-- Quizzes start easy and climb: in the first third of a module hard questions are left out when there are enough others,
-- and long vignettes and calculations come later in every deck. A quiz with nothing answered yet is drawn again.
create or replace function public._q_level(p_difficulty int, p_topic text, p_stem text) returns numeric language sql immutable set search_path to 'public' as $$
  select coalesce(p_difficulty, 2)
    + (case when p_topic in ('past','clinical') then 0.7 else 0 end)
    + (case when length(p_stem) > 180 then 0.5 else 0 end)
    + (case when p_stem ~* '(calculate|absorbance|[0-9] ?([µmn]mol|mol/L|g/L|mg/dL))' then 1.0 else 0 end)
$$;
create or replace function public.quiz_start(p_lesson uuid, p_fresh boolean default false) returns jsonb
language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); deck uuid[]; n int; s record; cur uuid; repl uuid; live boolean; early boolean;
begin
  perform public._learner_course(uid, p_lesson);
  live := exists (select 1 from lessons where id = p_lesson and (status = 'published' or public._preview()));
  if p_fresh then delete from quiz_sessions where user_id = uid and lesson_id = p_lesson; end if;
  delete from quiz_sessions where user_id = uid and lesson_id = p_lesson and answers = '{}'::jsonb;
  if not exists (select 1 from quiz_sessions where user_id = uid and lesson_id = p_lesson) then
    n := case when exists (select 1 from lessons where id = p_lesson and title like 'Final Boss%') then 100 when exists (select 1 from lessons where id = p_lesson and title ~ '^(Clinical Level|Test [0-9])') then 75 else 50 end;
    -- The first third of a module is for learning the ground: hard questions only if there is nothing else.
    select count(*) filter (where o.position < l.position) < count(*) / 3.0 into early
      from lessons l join lessons o on o.module_id = l.module_id where l.id = p_lesson
        and l.title !~ '^(Final Boss|Clinical Level|Test [0-9])';
    -- Draw by weight (past and clinical preferred, missed questions return more often), then play the deck from easy to hard.
    select array_agg(x.id order by x.lvl) into deck from (
      select y.id, y.lvl from (
        (select q.id, 0 pri, public._q_level(q.difficulty, q.topic, q.stem) + random() * 0.4 lvl,
            (early and (q.difficulty >= 3 or public._q_level(q.difficulty, q.topic, q.stem) >= 3.4)) hard,
            power(random(), 1.0 / greatest(public._q_weight(q.id, uid, q.topic, q.stem), 0.0001)) k
          from questions q where q.lesson_id = p_lesson and ((q.status = 'published' or public._preview()) or not live) and q.qtype <> 'mcq'
          order by hard, k desc limit ceil(n * 0.2)::int)
        union all
        (select q.id, 1 pri, public._q_level(q.difficulty, q.topic, q.stem) + random() * 0.4 lvl,
            (early and (q.difficulty >= 3 or public._q_level(q.difficulty, q.topic, q.stem) >= 3.4)) hard,
            power(random(), 1.0 / greatest(public._q_weight(q.id, uid, q.topic, q.stem), 0.0001)) k
          from questions q where q.lesson_id = p_lesson and ((q.status = 'published' or public._preview()) or not live) and q.qtype = 'mcq'
          order by hard, k desc limit n)
      ) y order by y.hard, y.pri, y.k desc limit n
    ) x;
    if deck is null then raise exception 'no quiz for this lesson'; end if;
    insert into quiz_sessions (user_id, lesson_id, qids) values (uid, p_lesson, deck);
  else
    select * into s from quiz_sessions where user_id = uid and lesson_id = p_lesson;
    select q into cur from unnest(s.qids) with ordinality as t(q, i) where not (s.answers ? q::text) order by i limit 1;
    if cur is not null then
      select q.id into repl from questions q
        where q.lesson_id = p_lesson and ((q.status = 'published' or public._preview()) or not live) and q.id <> all (s.qids)
        order by abs(public._q_level(q.difficulty, q.topic, q.stem) - coalesce((select public._q_level(c.difficulty, c.topic, c.stem) from questions c where c.id = cur), 2)),
          power(random(), 1.0 / greatest(public._q_weight(q.id, uid, q.topic, q.stem), 0.0001)) desc
        limit 1;
      if repl is not null then
        update quiz_sessions set qids = array_replace(qids, cur, repl), updated_at = now()
          where user_id = uid and lesson_id = p_lesson;
      end if;
    end if;
  end if;
  return public.quiz_state(p_lesson);
end $function$;
revoke all on function public._q_level(int,text,text) from public, anon, authenticated;
