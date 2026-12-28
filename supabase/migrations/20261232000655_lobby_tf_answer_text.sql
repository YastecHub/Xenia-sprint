-- True or False: after time is up, also send the real answer, so a player can see it when the proposed one was false.
do $$
declare d text; k text := $k$'tfTruth', case$k$;
begin
  select pg_get_functiondef('public.lobby_state(text)'::regprocedure) into d;
  if position('answerText' in d) > 0 then return; end if;
  if position(k in d) = 0 then raise exception 'lobby_state changed: marker not found'; end if;
  execute replace(d, k, $n$'answerText', case when phase = 'reveal' and l.game = 'true_false' then (select o.text from question_options o where o.id = corr) else null end,
        'tfTruth', case$n$);
end $$;
