-- Lets sign-up say whether a username is free, and suggest a free one. Signed-in people only.
create or replace function public.username_check(p text) returns jsonb language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); u text := lower(trim(p)); base text; cand text; n int := 0;
begin
  if uid is null then return jsonb_build_object('ok', false, 'why', 'signin'); end if;
  if u !~ '^[a-z0-9_]{3,20}$' then return jsonb_build_object('ok', false, 'why', 'format'); end if;
  if not exists (select 1 from profiles where lower(username) = u and id <> uid) then return jsonb_build_object('ok', true); end if;
  base := left(u, 16); cand := base;
  while exists (select 1 from profiles where lower(username) = cand and id <> uid) loop n := n + 1; cand := base || n::text; end loop;
  return jsonb_build_object('ok', false, 'why', 'taken', 'suggestion', cand);
end $$;
revoke all on function public.username_check(text) from public, anon;
grant execute on function public.username_check(text) to authenticated;
