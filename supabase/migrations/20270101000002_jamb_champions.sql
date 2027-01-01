-- JAMB Physics, Chemistry and Biology count towards the three subject champion awards.
do $$
declare def text := pg_get_functiondef('public._award_leaders'::regproc); s text;
begin
  foreach s in array array['physics','chemistry','biology'] loop
    if position(format('when ''jupeb-%s'' then ''%s''', s, s) in def) = 0 then raise exception 'unexpected _award_leaders'; end if;
    def := replace(def, format('when ''jupeb-%s'' then ''%s''', s, s), format('when ''jupeb-%s'' then ''%s'' when ''jamb-%s'' then ''%s''', s, s, s, s));
    def := replace(def, format(',''jupeb-%s''', s), format(',''jupeb-%s'',''jamb-%s''', s, s));
  end loop;
  execute def;
end $$;
