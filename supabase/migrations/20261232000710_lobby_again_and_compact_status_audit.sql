-- Anyone in a finished (non-solo) lobby may send it back to the waiting room; the host still starts the round.
create or replace function public.lobby_again(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); l lobbies;
begin
  select * into l from lobbies where code = upper(trim(p_code)) for update;
  if not found or uid is null or l.format = 'solo'
     or not exists (select 1 from lobby_players where lobby_id = l.id and user_id = uid) then
    return jsonb_build_object('ok', false);
  end if;
  if l.status = 'done' then perform _lobby_reset(l.id); end if;
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.lobby_again(text) from public, anon;
grant execute on function public.lobby_again(text) to authenticated;

-- Publishing thousands of questions logged every whole row; keep only the status change.
create or replace function public._audit_status() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.audit_logs (actor_id, action, entity, entity_id, detail)
  values (auth.uid(), tg_op, tg_table_name, new.id::text,
    jsonb_build_object('old', jsonb_build_object('status', old.status), 'new', jsonb_build_object('status', new.status)));
  return new;
end $$;
revoke all on function public._audit_status() from public, anon, authenticated;
drop trigger audit_status on public.questions;
create trigger audit_status after update on public.questions for each row
  when (old.status is distinct from new.status) execute function public._audit_status();
