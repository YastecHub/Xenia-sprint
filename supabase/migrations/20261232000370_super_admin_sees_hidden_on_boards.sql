-- The super admin sees everyone on the leaderboards; people who hid themselves are marked. Nobody else's view changes.
create or replace function public._is_super() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = auth.uid() and role = 'super_admin') $$;

do $$
declare r record; d text; flag text;
begin
  for r in select * from (values
      ('public.month_board()', 'show_on_general', 'p.id = auth.uid()'),
      ('public.class_board(uuid)', 'show_on_leaderboards', 'p.id = uid'),
      ('public.class_board_scoped(uuid,text,uuid,uuid)', 'show_on_leaderboards', 'p.id = uid'),
      ('public.league_board()', 'show_on_general', 's.user_id = uid')) v(fn, col, me) loop
    d := pg_get_functiondef(r.fn::regprocedure);
    if position('_is_super' in d) > 0 then continue; end if;
    flag := '(public._is_super() and not coalesce(p.' || r.col || ', true)) hidden';
    d := replace(d, 'coalesce(p.' || r.col || ', true)', 'coalesce(p.' || r.col || ', true) or public._is_super()');
    d := replace(d, r.me || ' is_me', r.me || ' is_me, ' || flag);
    d := replace(d, '''is_me'', is_me', '''is_me'', is_me, ''hidden'', hidden');
    if position(flag in d) = 0 or position('''hidden'', hidden' in d) = 0 or position('or public._is_super()' in d) = 0 then
      raise exception 'could not patch %', r.fn;
    end if;
    execute d;
  end loop;
end $$;
