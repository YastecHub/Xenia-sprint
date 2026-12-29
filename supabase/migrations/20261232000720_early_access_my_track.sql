-- Applied via MCP: accounts in track_access see their closed level. Without this, my_track() fell back to 'mbbs'.
create or replace function public.my_track() returns text language sql stable security definer set search_path to 'public' as $$
  select coalesce((select p.track from profiles p join tracks t on t.id = p.track
    where p.id = auth.uid() and (t.open or public.is_admin() or exists (select 1 from track_access a where a.user_id = p.id and a.track = p.track))), 'mbbs') $$;
