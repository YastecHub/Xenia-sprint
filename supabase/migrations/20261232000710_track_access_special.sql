-- Applied via MCP: per-account access to a closed level (track_access). Listed accounts see the level in My level
-- and may change levels without the monthly limit, league reset or prize exclusion. Granted to two named accounts for 100l.
-- (set_track, level_changes_left and the tracks_read policy were updated; see the live database for the final bodies.)
create table if not exists public.track_access (user_id uuid not null references auth.users(id) on delete cascade, track text not null references public.tracks(id) on delete cascade, unlimited boolean not null default true, created_at timestamptz not null default now(), primary key (user_id, track));
