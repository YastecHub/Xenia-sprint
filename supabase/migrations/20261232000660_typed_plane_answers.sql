-- Typed answers: accept doubled-letter slips (saggital) and other names for the sagittal plane,
-- and stop accepting an answer that lists two planes.
do $do$
declare d text := pg_get_functiondef('public._syn(text)'::regprocedure);
begin
  if position('midsagittal' in d) > 0 then return; end if;
  if position('return s;' in d) = 0 then raise exception 'syn anchor not found'; end if;
  execute replace(d, 'return s;', $r$s := regexp_replace(s, 'sagg?itt?al\M', 'sagittal', 'g');
  s := regexp_replace(s, '\m(mid|para)[ -]?sagittal\M', 'sagittal', 'g');
  s := regexp_replace(s, '\mmedian sagittal\M', 'sagittal', 'g');
  s := regexp_replace(s, '\mmedian plane\M', 'sagittal plane', 'g');
  s := regexp_replace(s, '^\s*(the )?median\s*$', 'sagittal', 'g');
  s := regexp_replace(s, '(sagittal( plane)?) (about|around) (a |an |the )?[a-z-]+ axis', '\1', 'g');
  return s;$r$);
end $do$;

do $do$
declare d text := pg_get_functiondef('public._loosen(text,text)'::regprocedure);
  anchor text := 'n := 0;';
begin
  if position('collapsed' in d) > 0 then return; end if;
  if position(anchor in d) = 0 then raise exception 'loosen anchor not found'; end if;
  -- collapsed: same word once repeated letters are squeezed to one
  execute replace(d, anchor, $r$select a into best from unnest(kw) a where length(a) >= 5
        and regexp_replace(a, '(.)\1+', '\1', 'g') = regexp_replace(word, '(.)\1+', '\1', 'g') limit 1; -- collapsed
      if best is not null then res := res || best; continue; end if;
      n := 0;$r$);
end $do$;

create or replace function public._two_planes(k text, r text) returns boolean language sql immutable as $$
  select count(*) filter (where x.r ~ ('\m' || p)) >= 2 and count(*) filter (where x.k ~ ('\m' || p)) < 2
  from unnest(array['sagittal','coronal','transverse','oblique']) p,
  (select regexp_replace(public._syn(k), '\m\w+ axis\M', '', 'g') k, regexp_replace(public._syn(r), '\m\w+ axis\M', '', 'g') r) x $$;
revoke all on function public._two_planes(text, text) from public, anon, authenticated;

do $do$
declare d text := pg_get_functiondef('public.grade_x(uuid,jsonb)'::regprocedure);
  anchor text := 'elsif qt = ''explain'' then';
begin
  if position('_two_planes' in d) > 0 then return; end if;
  if position(anchor in d) = 0 then raise exception 'grade anchor not found'; end if;
  execute replace(d, anchor, 'good := good and not public._two_planes(k #>> ''{0}'', r);
  ' || anchor);
end $do$;
