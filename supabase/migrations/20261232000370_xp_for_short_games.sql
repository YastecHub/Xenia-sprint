-- Sudden Death and Survivor can end before anyone has answered three questions, which paid no XP at all.
-- A player now qualifies after three answers, or all the questions of a game that ended sooner, or one answer if they were knocked out.
do $do$
declare def text; new text;
begin
  select pg_get_functiondef('public.lobby_settle(uuid)'::regprocedure) into def;
  new := replace(def, 'select p.user_id, p.score, p.team, rank()', 'select p.user_id, p.score, p.team, p.out, rank()');
  new := replace(new, 'continue when ans < 3;', 'continue when ans < case when r.out then 1 else least(3, greatest(n, 1)) end;');
  if position('p.out, rank()' in new) = 0 or position('case when r.out' in new) = 0 then raise exception 'lobby_settle changed: not patched'; end if;
  execute new;
end $do$;
