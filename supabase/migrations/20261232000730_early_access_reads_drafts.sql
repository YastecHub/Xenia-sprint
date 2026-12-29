-- Applied via MCP: accounts in track_access for 100l (and currently on it) can read its draft content, like staff. Nothing is published.
create or replace function public._preview() returns boolean language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from track_access a join profiles p on p.id = a.user_id and p.track = a.track where a.user_id = auth.uid() and a.track = '100l') $$;
revoke all on function public._preview() from public, anon;
grant execute on function public._preview() to authenticated;
-- Also applied: *_preview select policies on modules, lessons, lesson_sections, questions and flashcards, and the learner
-- functions were rewritten so status = 'published' reads (status = 'published' or public._preview()). See the live database.
