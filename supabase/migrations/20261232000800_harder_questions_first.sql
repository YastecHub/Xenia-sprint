-- Quizzes, mocks, practice, games and lobbies pick real exam-style questions first. The glossary templates
-- (term/definition matching, "True or false: the answer to ...") are only used when a lesson or module has
-- run out of the others. Nothing is deleted or edited; this only changes the order questions are drawn in.
create or replace function public._easy_rank(p_stem text) returns int
language sql immutable as $$
  select case
    when p_stem ~ '^True or false: (the answer to|“[^”]*” goes with)' then 2
    when p_stem ~ '^(Which term fits|Which term matches|Name this|Name the structure or term|Which of these goes with|Which description fits|Which description matches|Which of these best describe)' then 1
    else 0 end
$$;

do $$
declare r record; d text; pairs text[]; i int;
begin
  for r in select * from (values
    ('quiz_start(uuid,boolean)', array[
      'select q.id, q.qtype, 0 pri from', 'select q.id, q.qtype, 0 pri, public._easy_rank(q.stem) rk from',
      'select q.id, q.qtype, 1 pri from', 'select q.id, q.qtype, 1 pri, public._easy_rank(q.stem) rk from',
      'order by exists (select 1 from quiz_responses', 'order by public._easy_rank(q.stem), exists (select 1 from quiz_responses',
      'order by x.pri, random() limit n', 'order by x.pri, x.rk, random() limit n']),
    ('_harder_pick(uuid,uuid[])', array['order by coalesce(q.difficulty, 2) desc', 'order by public._easy_rank(q.stem), coalesce(q.difficulty, 2) desc']),
    ('cbt_paper(uuid,integer)', array['order by random() limit least', 'order by public._easy_rank(q.stem), random() limit least']),
    ('practice_questions(integer)', array['order by random() limit case', 'order by public._easy_rank(q.stem), random() limit case']),
    ('lobby_start(text)', array[
      'order by random() limit 300', 'order by public._easy_rank(q.stem), random() limit 300',
      'order by random() limit coalesce(l.qn', 'order by public._easy_rank(c.stem), random() limit coalesce(l.qn']),
    ('blitz_quiz(uuid[],text,text,integer,text,text)', array['random() r', 'public._easy_rank(q.stem) + random() r']),
    ('topic_quiz(uuid[],text,text,integer)', array['order by random()', 'order by public._easy_rank(q.stem), random()'])
  ) as v(sig, p) loop
    d := pg_get_functiondef(('public.' || r.sig)::regprocedure);
    if position('_easy_rank' in d) > 0 then continue; end if;
    pairs := r.p;
    for i in 1 .. array_length(pairs, 1) / 2 loop
      if position(pairs[2*i-1] in d) = 0 then raise exception '% : pattern not found: %', r.sig, pairs[2*i-1]; end if;
      d := replace(d, pairs[2*i-1], pairs[2*i]);
    end loop;
    execute d;
  end loop;
end $$;
