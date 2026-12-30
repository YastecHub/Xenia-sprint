# Making the medicine (MBBS) questions MB-exam standard

State on 30 Dec 2026: about 97,000 published medicine questions, about 76,000 of them glossary templates
(term/definition matching, or "True or false: the answer to ..."). `public._easy_rank(stem)` marks them
(1 or 2; 0 is a real question). Quizzes, CBT mocks, practice, games and lobbies now draw rank 0 first.

## The job
Rewrite template MCQs in place into exam-style questions until every lesson has at least 50 rank-0 questions.
One lesson per statement, about 40 to 45 questions at a time. Finished: BCH 201 lesson 1.

- Clinical or applied stems, or a discriminating fact. No "which term matches" wording, no hints.
- Four options of the same category and similar length; wrong ones are real near-misses. Exactly one right answer.
- A one-line explanation. No emojis. Original wording, never copied from a textbook. Never call it verified.
- Do not repeat a stem already in the lesson. Base content on the lesson's sections and flashcards.
- Do not delete, do not change status, do not rewrite questions whose rank is already 0.

## How to write it
Send the rows as lines `stem|correct|wrong|wrong|wrong|explanation` in one statement that:
backs up the old stem into `_stem_backup(id,stem)` and old options into
`question_quality_bak(question_id,option_id,old_text,old_position,note)` (put the old explanation in the note),
keeps `question_answers.correct_option_id` and changes that option's text to the right answer, sets the other
three option texts, the stem, `difficulty = 3` and the explanation. Use `set statement_timeout='55s'`.
The full statement is below; put in the lesson id and rows.

```sql
with d as (select n::int n, split_part(r,'|',1) s, split_part(r,'|',2) c, array[split_part(r,'|',3),split_part(r,'|',4),split_part(r,'|',5)] w, split_part(r,'|',6) e
  from regexp_split_to_table($j$ROWS$j$, E'\n') with ordinality as x(r,n)),
t as (select q.id, q.stem, a.correct_option_id cid, a.explanation ex, row_number() over (order by public._easy_rank(q.stem) desc, md5(q.id::text)) n
  from questions q join question_answers a on a.question_id=q.id
  where q.lesson_id='LESSON_ID' and q.status='published' and q.qtype='mcq' and public._easy_rank(q.stem)>0
    and (select count(*) from question_options o where o.question_id=q.id)=4),
j as materialized (select t.id, t.cid, t.stem old_stem, t.ex old_ex, d.* from t join d using (n)),
sb as (insert into _stem_backup(id,stem) select id, old_stem from j where not exists (select 1 from _stem_backup b where b.id=j.id) returning 1),
slot as (select o.id oid, o.question_id qid, o.text, o.position pos, j.old_ex, (o.id=j.cid) ok,
  case when o.id=j.cid then j.c else j.w[(row_number() over (partition by o.question_id, (o.id=j.cid) order by o.position))::int] end nt
  from question_options o join j on j.id=o.question_id),
bk as (insert into question_quality_bak(question_id,option_id,old_text,old_position,note)
  select qid,oid,text,pos,'exam-style rewrite'||case when ok then '; old explanation: '||coalesce(old_ex,'') else '' end from slot returning 1),
u1 as (update question_options o set text=s.nt from slot s where o.id=s.oid returning 1),
u2 as (update questions q set stem=j.s, difficulty=3 from j where q.id=j.id returning 1),
u3 as (update question_answers a set explanation=j.e from j where a.question_id=j.id returning 1)
select (select count(*) from u2) stems,(select count(*) from u1) options,(select count(*) from u3) expl;
```
