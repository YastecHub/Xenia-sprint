-- Applied via MCP: a learner may change level twice per calendar month (Lagos time), replacing the 90-day rule.
-- XP is already stored per level (xp_events.track), so going back to a level finds its XP again.
create or replace function public.set_track(p_track text) returns text language plpgsql security definer set search_path to 'public' as $function$ begin
  if auth.uid() is null then raise exception 'sign in first'; end if;
  if not exists (select 1 from tracks where id=p_track and (open or public.is_admin())) then raise exception 'not available yet'; end if;
  if not public.is_admin() and exists (select 1 from profiles where id=auth.uid() and track is distinct from p_track) then
    if (select count(*) from level_changes where user_id=auth.uid() and (at at time zone 'Africa/Lagos') >= date_trunc('month', now() at time zone 'Africa/Lagos')) >= 2 then raise exception 'level change too soon'; end if;
    insert into level_changes(user_id) values (auth.uid());
    update league_state set tier=0, joined_week=public.week_start(), last_result=null where user_id=auth.uid();
    update student_records set level = case p_track when '100l' then '100' when 'jupeb' then 'jupeb' else '200' end, verified=false, updated_at=now() where user_id=auth.uid();
  end if;
  update profiles set track=p_track where id=auth.uid();
  return p_track;
end $function$;
create or replace function public.level_changes_left() returns int language sql stable security definer set search_path to 'public' as $$
  select greatest(2 - (select count(*)::int from level_changes where user_id=auth.uid() and (at at time zone 'Africa/Lagos') >= date_trunc('month', now() at time zone 'Africa/Lagos')), 0)
$$;
grant execute on function public.level_changes_left() to authenticated;
