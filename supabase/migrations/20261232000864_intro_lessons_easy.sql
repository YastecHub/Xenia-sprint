-- Introduction lessons stay introductory, and short decks are topped back up.
create or replace function public._q_case(p_stem text) returns boolean language sql immutable as $$
  select p_stem ~* '((year|month|week|day)-old|\ypatient|\yman\y|\ywoman\y|\yboy\y|\ygirl\y|\ychild\y|\yinfant|\yneonate|\ynewborn|volunteer|calculat|absorbance|[0-9] ?([µmn]mol|mol/L|g/L|mg/dL|U/L))'
$$;
revoke execute on function public._q_case(text) from public, anon, authenticated;

create or replace function public.quiz_start(p_lesson uuid, p_fresh boolean default false) returns jsonb
language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); deck uuid[]; n int; s record; cur uuid; repl uuid; live boolean; early boolean; intro boolean; want int;
begin
  perform public._learner_course(uid, p_lesson);
  live := exists (select 1 from lessons where id = p_lesson and (status = 'published' or public._preview()));
  if p_fresh then delete from quiz_sessions where user_id = uid and lesson_id = p_lesson; end if;
  delete from quiz_sessions where user_id = uid and lesson_id = p_lesson and answers = '{}'::jsonb;
  n := case when exists (select 1 from lessons where id = p_lesson and title like 'Final Boss%') then 100 when exists (select 1 from lessons where id = p_lesson and title ~ '^(Clinical Level|Test [0-9])') then 75 else 50 end;
  -- The first third of a module is for learning the ground: hard questions only if there is nothing else.
  select count(*) filter (where o.position < l.position) < count(*) / 3.0 into early
    from lessons l join lessons o on o.module_id = l.module_id where l.id = p_lesson
      and l.title !~ '^(Final Boss|Clinical Level|Test [0-9])';
  -- The first three lessons of a module are introductions: no patient cases or calculations unless nothing else is left.
  select l.title !~ '^(Final Boss|Clinical Level|Test [0-9])' and (select count(*) from lessons o where o.module_id = l.module_id and o.position < l.position and o.title !~ '^(Final Boss|Clinical Level|Test [0-9])') < 3
    into intro from lessons l where l.id = p_lesson;
  if not exists (select 1 from quiz_sessions where user_id = uid and lesson_id = p_lesson) then
    -- Draw by weight (past and clinical preferred, missed questions return more often), then play the deck from easy to hard.
    select array_agg(x.id order by x.hard, x.lvl) into deck from (
      select y.id, y.lvl, y.hard from (
        (select q.id, 0 pri, public._q_level(q.difficulty, q.topic, q.stem) + random() * 0.4 lvl,
            ((early and (q.difficulty >= 3 or public._q_level(q.difficulty, q.topic, q.stem) >= 3.4)) or (intro and (q.difficulty >= 3 or public._q_case(q.stem)))) hard,
            power(random(), 1.0 / greatest(public._q_weight(q.id, uid, q.topic, q.stem), 0.0001)) k
          from questions q where q.lesson_id = p_lesson and ((q.status = 'published' or public._preview()) or not live) and q.qtype <> 'mcq'
          order by hard, k desc limit ceil(n * 0.2)::int)
        union all
        (select q.id, 1 pri, public._q_level(q.difficulty, q.topic, q.stem) + random() * 0.4 lvl,
            ((early and (q.difficulty >= 3 or public._q_level(q.difficulty, q.topic, q.stem) >= 3.4)) or (intro and (q.difficulty >= 3 or public._q_case(q.stem)))) hard,
            power(random(), 1.0 / greatest(public._q_weight(q.id, uid, q.topic, q.stem), 0.0001)) k
          from questions q where q.lesson_id = p_lesson and ((q.status = 'published' or public._preview()) or not live) and q.qtype = 'mcq'
          order by hard, k desc limit n)
      ) y order by y.hard, y.pri, y.k desc limit n
    ) x;
    if deck is null then raise exception 'no quiz for this lesson'; end if;
    insert into quiz_sessions (user_id, lesson_id, qids) values (uid, p_lesson, deck);
  else
    select * into s from quiz_sessions where user_id = uid and lesson_id = p_lesson;
    -- A deck left short (questions taken out, or more added since) is topped back up.
    want := n - cardinality(s.qids);
    if want > 0 then
      update quiz_sessions set updated_at = now(), qids = qids || coalesce((select array_agg(z.id order by z.hard, z.lvl) from (
          select q.id, (intro and (q.difficulty >= 3 or public._q_case(q.stem))) hard, public._q_level(q.difficulty, q.topic, q.stem) lvl
            from questions q where q.lesson_id = p_lesson and ((q.status = 'published' or public._preview()) or not live) and q.id <> all (s.qids)
            order by 2, random() limit want) z), '{}'::uuid[])
        where user_id = uid and lesson_id = p_lesson;
      select * into s from quiz_sessions where user_id = uid and lesson_id = p_lesson;
    end if;
    select q into cur from unnest(s.qids) with ordinality as t(q, i) where not (s.answers ? q::text) order by i limit 1;
    if cur is not null then
      select q.id into repl from questions q
        where q.lesson_id = p_lesson and ((q.status = 'published' or public._preview()) or not live) and q.id <> all (s.qids)
        order by (intro and (q.difficulty >= 3 or public._q_case(q.stem))), abs(public._q_level(q.difficulty, q.topic, q.stem) - coalesce((select public._q_level(c.difficulty, c.topic, c.stem) from questions c where c.id = cur), 2)),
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
