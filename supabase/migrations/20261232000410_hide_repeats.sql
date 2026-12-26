-- NOT YET APPLIED (waiting for approval). The column, the _content_hidden list and the hidden flags were already set directly.
alter table public.flashcards add column if not exists hidden boolean not null default false;

drop policy if exists flashcards_not_hidden on public.flashcards;
create policy flashcards_not_hidden on public.flashcards as restrictive for select using (not hidden);
create or replace view public.flashcards_live as select * from public.flashcards where not hidden;
revoke all on public.flashcards_live from anon, authenticated, public;
do $$
declare r record; d text; e text;
begin
  for r in select p.oid from pg_proc p where p.pronamespace = 'public'::regnamespace
    and p.proname in ('offline_pack','flash_counts','match_start','bonus_start','free_library','free_cards','flash_deck','offline_manifest') loop
    d := pg_get_functiondef(r.oid);
    e := regexp_replace(d, '\m(from|join)\s+(public\.)?flashcards\M', '\1 public.flashcards_live', 'gi');
    if e <> d then execute e; end if;
  end loop;
end $$;

-- Lets an admin read the list of repeated and off-topic questions, for the archive button in Admin > Content.
grant select on public._content_hidden to authenticated;
drop policy if exists content_hidden_admin on public._content_hidden;
create policy content_hidden_admin on public._content_hidden for select to authenticated using (public.is_admin());
