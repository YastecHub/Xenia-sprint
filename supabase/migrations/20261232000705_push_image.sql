alter table public.notifications add column if not exists image text;
drop function if exists public.push_pending(text);
create function public.push_pending(p_secret text) returns table(nid uuid, title text, body text, link text, image text, endpoint text, p256dh text, auth text)
language plpgsql security definer set search_path to 'public' as $$
begin
  if p_secret is distinct from (select v from app_secrets where k='cron') then raise exception 'no'; end if;
  return query select n.id, n.title, n.body, coalesce(n.link,'/notifications'), n.image, s.endpoint, s.p256dh, s.auth
    from notifications n join push_subscriptions s on s.user_id=n.user_id where not n.pushed and n.created_at > now() - interval '1 day';
end $$;
grant execute on function public.push_pending(text) to anon, authenticated, service_role;   -- gated by the cron secret inside
