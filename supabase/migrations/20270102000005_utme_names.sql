-- The UTME level and its awards are named UTME on screen; the internal id stays "jamb".
update public.tracks set title = 'UTME (JAMB)' where id = 'jamb';
do $$ declare d text; begin
  d := pg_get_functiondef('public._award_extras(date)'::regprocedure);
  d := replace(d, $a$'JAMB ' ||$a$, $b$'UTME ' ||$b$);
  execute d;
end $$;
