-- Typed answers: accept word forms (face/facing, palm/palms) and small typos (fowards), never another real term.
create table if not exists public._vocab (w text primary key);
alter table public._vocab enable row level security;
revoke all on public._vocab from anon, authenticated;
insert into public._vocab
  select x from (select regexp_split_to_table(lower(text), '[^a-z]+') x from public.question_options) s
  where length(x) >= 4 group by x having count(*) >= 3 on conflict do nothing;

create or replace function public._stem(w text) returns text language sql immutable as $$
  select case when length(s) >= 4 and right(s,1) = 'e' then left(s, -1) else s end from (
    select case when w ~ '^.{3,}ing$' then left(w, -3) when w ~ '^.{3,}ed$' then left(w, -2)
      when w ~ '^.{3,}[^siu]s$' then left(w, -1) else w end s) x $$;

create or replace function public._loosen(k text, r text) returns text
language plpgsql stable set search_path = public, extensions as $$
declare kw text[] := regexp_split_to_array(lower(coalesce(k,'')), '[^a-z0-9]+');
  word text; x text; best text; n int; res text[] := '{}';
begin
  foreach word in array regexp_split_to_array(lower(coalesce(r,'')), '[^a-z0-9]+') loop
    if word = '' or word = any(kw) then res := res || word; continue; end if;
    best := null;
    select a into best from unnest(kw) a where a <> '' and public._stem(a) = public._stem(word) limit 1;
    if best is null and length(word) >= 5 and not exists (select 1 from public._vocab v where v.w = word) then
      n := 0;
      foreach x in array kw loop
        if length(x) >= 5 and left(x,1) = left(word,1)
           and least(levenshtein(x, word), levenshtein(public._stem(x), public._stem(word))) <= (case when length(x) >= 9 then 2 else 1 end)
        then best := x; n := n + 1; end if;
      end loop;
      if n <> 1 then best := null; end if;
    end if;
    res := res || coalesce(best, word);
  end loop;
  return array_to_string(res, ' ');
end $$;

do $do$
declare d text := pg_get_functiondef('public.grade_x(uuid,jsonb)'::regprocedure);
  anchor text := 'or public._nz(public._numnorm(a)) = public._nz(public._numnorm(r))';
begin
  if position('_loosen' in d) > 0 then return; end if;
  if position(anchor in d) = 0 then raise exception 'anchor not found'; end if;
  execute replace(d, anchor, 'or public._near_answer(public._syn(a), public._loosen(public._syn(a), public._syn(r))) or public._has_keywords(public._syn(a), public._loosen(public._syn(a), public._syn(r)))
      ' || anchor);
end $do$;

-- Reported questions with two right answers.
update public.question_options set text = 'The medial (ulnar) side' where id = 'bf34ab68-0976-48dd-b03b-d0e5b52675a3';
update public.questions set stem = 'Type the answer: A CT slice shows both lungs side by side, with the sternum at the front and a vertebra at the back. Which plane is it?'
 where id = 'f9f5c948-aae5-4819-8da4-0c56c824a8fe';
-- The bulk changes made the same day (extra right-hand answers on matching questions, and 144 wrong
-- options that repeated the right term) were run directly on the database in batches.
