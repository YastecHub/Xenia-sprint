-- The monthly board shows the score it is sorted by.
do $$
declare d text;
begin
  d := pg_get_functiondef('public.month_board()'::regprocedure);
  if d like '%''score'', score%' then return; end if;
  d := replace(d, 'coalesce(k.xp, 0) xp, k.accuracy', 'coalesce(k.xp, 0) xp, k.score, k.accuracy');
  d := replace(d, '''xp'', xp, ''accuracy''', '''xp'', xp, ''score'', score, ''accuracy''');
  execute d;
end $$;
