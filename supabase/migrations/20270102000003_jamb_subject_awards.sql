-- JAMB candidates get their own best-in-subject awards (English, Mathematics, Biology, Physics, Chemistry).
do $do$
declare d text;
begin
  d := pg_get_functiondef('public._award_leaders(timestamptz,timestamptz,boolean)'::regprocedure);
  d := replace(d, $a$when 'l100-physics' then 'physics' when 'jupeb-physics' then 'physics' when 'jamb-physics' then 'physics'$a$, $b$when 'l100-physics' then 'physics' when 'jupeb-physics' then 'physics' when 'jamb-physics' then 'jamb_physics' when 'jamb-english' then 'jamb_english' when 'jamb-mathematics' then 'jamb_mathematics'$b$);
  d := replace(d, $a$when 'jamb-chemistry' then 'chemistry'$a$, $b$when 'jamb-chemistry' then 'jamb_chemistry'$b$);
  d := replace(d, $a$when 'jamb-biology' then 'biology' end award$a$, $b$when 'jamb-biology' then 'jamb_biology' end award$b$);
  d := replace(d, $a$'jupeb-biology','jamb-biology')$a$, $b$'jupeb-biology','jamb-biology','jamb-english','jamb-mathematics')$b$);
  d := replace(d, $a$when 'chemistry' then 10 else 11 end$a$, $b$when 'chemistry' then 10 when 'biology' then 11 when 'jamb_english' then 12 when 'jamb_mathematics' then 13 when 'jamb_biology' then 14 when 'jamb_physics' then 15 else 16 end$b$);
  execute d;
  d := pg_get_functiondef('public._award_extras(date)'::regprocedure);
  d := replace(d, $a$else initcap(w.award) || ' Champion' end;$a$, $b$else case when w.award like 'jamb\_%' then 'JAMB ' || initcap(substr(w.award, 6)) else initcap(w.award) end || ' Champion' end;$b$);
  execute d;
  d := pg_get_functiondef('public.month_winners()'::regprocedure);
  d := replace(d, $a$'physics','chemistry','biology'], a.award)$a$, $b$'physics','chemistry','biology','jamb_english','jamb_mathematics','jamb_biology','jamb_physics','jamb_chemistry'], a.award)$b$);
  execute d;
end $do$;
