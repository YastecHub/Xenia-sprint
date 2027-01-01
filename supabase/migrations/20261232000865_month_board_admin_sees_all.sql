-- Board viewers: accounts the owner trusts to see plan, last-online and hidden tags for their own level. No other admin powers.
create table if not exists public.board_viewers (user_id uuid primary key references public.profiles(id) on delete cascade, added_at timestamptz not null default now());
alter table public.board_viewers enable row level security;

create or replace function public._sees_boards() returns boolean language sql stable security definer set search_path to 'public' as $$
  select public._is_super() or exists (select 1 from public.board_viewers where user_id = auth.uid()) $$;
revoke execute on function public._sees_boards() from public, anon, authenticated;

do $$
declare f text; d text;
begin
  foreach f in array array['league_board','month_board','class_board_scoped'] loop
    select pg_get_functiondef(oid) into d from pg_proc where proname = f and pronamespace = 'public'::regnamespace;
    d := replace(d, 'public._is_super()', 'public._sees_boards()');
    -- The General board lists the top 200 for learners; these viewers see every learner.
    d := replace(d, 'where rk <= 200 or is_me', 'where rk <= 200 or is_me or public._sees_boards()');
    execute d;
  end loop;
  d := pg_get_functiondef('public.paid_plans'::regproc);
  d := replace(d, 'public.has_role(array[''super_admin'']::public.app_role[])', 'public._sees_boards()');
  d := replace(d, ') ls on true)', ') ls on true where public._is_super() or coalesce(p.track,''mbbs'') = public.my_track())');
  execute d;
end $$;
