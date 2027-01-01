-- Top 3 each get free days (30, 20, 15) in place of the discount deal; each of the 8 extra awards gives 2 extra weeks (was 3 days).
do $$
declare def text;
begin
  def := pg_get_functiondef('public._award_month'::regproc);
  if position('(array[null, 500, 800])[w.rk]' in def) = 0 then raise exception 'unexpected _award_month'; end if;
  execute replace(def, '(array[null, 500, 800])[w.rk]', 'null::int');
  def := pg_get_functiondef('public._award_extras'::regproc);
  if position('interval ''3 days''' in def) = 0 then raise exception 'unexpected _award_extras'; end if;
  execute replace(replace(def, 'interval ''3 days''', 'interval ''14 days'''), 'and 3 free days.', 'and 2 extra weeks free.');
end $$;
