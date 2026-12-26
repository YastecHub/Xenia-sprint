-- NOT YET APPLIED to the database: the Supabase confirmation prompt got no answer. Apply it, then remove this line.
-- A username can be changed twice in a calendar month (Lagos time).
create table if not exists public.username_changes (user_id uuid not null references public.profiles(id) on delete cascade, at timestamptz not null default now());
create index if not exists username_changes_user on public.username_changes (user_id, at);
alter table public.username_changes enable row level security;
revoke all on public.username_changes from anon, authenticated;

create or replace function public._username_limit() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if old.username is null or auth.uid() is distinct from old.id then return new; end if;
  if (select count(*) from username_changes c where c.user_id = old.id
        and date_trunc('month', c.at at time zone 'Africa/Lagos') = date_trunc('month', now() at time zone 'Africa/Lagos')) >= 2 then
    raise exception 'username_limit';
  end if;
  insert into username_changes (user_id) values (old.id);
  return new;
end $$;
drop trigger if exists username_limit on public.profiles;
create trigger username_limit before update of username on public.profiles for each row
  when (old.username is distinct from new.username) execute function public._username_limit();

create or replace function public.set_username(p text) returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); u text := lower(trim(p));
begin
  if uid is null then return jsonb_build_object('ok', false, 'why', 'signin'); end if;
  if u !~ '^[a-z0-9_]{3,20}$' then return jsonb_build_object('ok', false, 'why', 'format'); end if;
  if exists (select 1 from profiles where lower(username) = u and id <> uid) then return jsonb_build_object('ok', false, 'why', 'taken'); end if;
  begin
    update profiles set username = u where id = uid;
  exception when raise_exception then
    if sqlerrm = 'username_limit' then return jsonb_build_object('ok', false, 'why', 'limit'); end if;
    raise;
  end;
  return jsonb_build_object('ok', true, 'username', u);
end $$;

-- Anyone without a username gets one, the same way the app makes it.
do $$
declare r record; base text; cand text; n int;
begin
  for r in select id, display_name from public.profiles where onboarded and username is null loop
    base := left(regexp_replace(lower(coalesce(r.display_name,'student')), '[^a-z0-9]+', '', 'g'), 14);
    if length(base) < 3 then base := 'student'; end if;
    cand := base; n := 0;
    while exists (select 1 from public.profiles where lower(username) = cand) loop n := n + 1; cand := base || n::text; end loop;
    update public.profiles set username = cand where id = r.id;
  end loop;
end $$;

-- Leaderboards show the username.
do $$
declare f text; d text; e text;
begin
  foreach f in array array['public.month_board()','public.class_board(uuid)','public.class_board_scoped(uuid,text,uuid,uuid)','public.league_board()','public.month_winners()','public.leaderboard(text,uuid,uuid)'] loop
    d := pg_get_functiondef(f::regprocedure);
    e := replace(d, '''name'', display_name,', '''name'', coalesce(username, display_name),');
    e := replace(e, '''name'', p.display_name,', '''name'', coalesce(p.username, p.display_name),');
    e := replace(e, 'p.display_name, p.avatar, coalesce(x.xp,0)', 'coalesce(p.username, p.display_name), p.avatar, coalesce(x.xp,0)');
    if e = d then raise exception 'nothing changed in %', f; end if;
    execute e;
  end loop;
end $$;
