-- A chat message in a lobby notifies the other players (in-app toast and phone push), at most once per 30 seconds per person per lobby.
create or replace function public.lobby_say(p_code text, p_text text) returns boolean language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); l uuid; c text := upper(trim(p_code)); t text := left(trim(coalesce(p_text, '')), 200); nm text; u uuid;
begin
  select b.id into l from lobbies b join lobby_players p on p.lobby_id = b.id and p.user_id = uid where b.code = c;
  if l is null or t = '' then return false; end if;
  if (select count(*) from lobby_chat where lobby_id = l and user_id = uid and at > now() - interval '10 seconds') >= 5 then return false; end if;
  insert into lobby_chat(lobby_id, user_id, text) values (l, uid, t);
  delete from lobby_chat where lobby_id = l and id <= (select id from lobby_chat where lobby_id = l order by id desc offset 60 limit 1);
  select display_name into nm from profiles where id = uid;
  for u in select lp.user_id from lobby_players lp join profiles pr on pr.id = lp.user_id where lp.lobby_id = l and lp.user_id <> uid loop
    continue when exists (select 1 from notifications n where n.user_id = u and n.kind = 'lobby' and n.link = '/lobby/' || c and n.created_at > now() - interval '30 seconds');
    insert into notifications(user_id, kind, title, body, link, actor_id) values (u, 'lobby', coalesce(nm, 'A player') || ' in lobby ' || c, left(t, 90), '/lobby/' || c, uid);
  end loop;
  return true;
end $$;
