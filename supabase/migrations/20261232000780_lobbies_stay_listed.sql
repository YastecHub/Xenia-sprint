-- A lobby you joined stays in your list, labelled with its host, until you leave it yourself.
create or replace function public.lobby_leave(p_code text) returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then return jsonb_build_object('ok', false, 'why', 'auth'); end if;
  -- The host keeps their own lobby (they delete it instead). A game in progress keeps its players until it ends.
  delete from lobby_players p using lobbies l
   where l.id = p.lobby_id and l.code = upper(trim(p_code)) and p.user_id = uid and l.host <> uid and l.status in ('waiting', 'done');
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.my_lobbies() returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('code', l.code, 'name', l.name, 'game', l.game, 'status', l.status, 'format', l.format,
    'players', (select count(*) from lobby_players p where p.lobby_id = l.id), 'at', l.created_at,
    'mine', l.host = auth.uid(), 'host', (select display_name from profiles where id = l.host)) order by l.created_at desc), '[]'::jsonb)
  from (select * from lobbies b where b.format <> 'solo' and (b.host = auth.uid() or exists (select 1 from lobby_players p where p.lobby_id = b.id and p.user_id = auth.uid()))
        order by b.created_at desc limit 30) l;
$$;
