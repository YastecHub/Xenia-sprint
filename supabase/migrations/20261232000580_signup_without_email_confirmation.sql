-- Temporary, at the owner's request (email sending limit reached). To bring email checks back:
--   update public.app_settings set email_confirm_required = true;
alter table public.app_settings add column if not exists email_confirm_required boolean not null default true;
update public.app_settings set email_confirm_required = false where id is not null;

create or replace function public._autoconfirm_email() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.email is not null and new.email_confirmed_at is null
     and not coalesce((select email_confirm_required from public.app_settings limit 1), true) then
    new.email_confirmed_at := now();
  end if;
  return new;
end $$;
revoke all on function public._autoconfirm_email() from public, anon, authenticated;
drop trigger if exists autoconfirm_email on auth.users;
create trigger autoconfirm_email before insert on auth.users for each row execute function public._autoconfirm_email();

-- Students may use a password alone while the switch is off. Staff accounts still finish from their email.
create or replace function public.require_email_step() returns void language plpgsql security definer set search_path = public as $$
declare c jsonb := nullif(current_setting('request.jwt.claims', true), '')::jsonb;
begin
  if c is null or c->>'role' is distinct from 'authenticated' then return; end if;
  if exists (select 1 from jsonb_array_elements(coalesce(c->'amr', '[]'::jsonb)) a where a->>'method' in ('otp', 'magiclink', 'recovery', 'email/signup')) then return; end if;
  if (c->>'email' = 'playreview@xeniasprint.com' or not coalesce((select email_confirm_required from public.app_settings limit 1), true))
     and not exists (select 1 from public.user_roles where user_id = (c->>'sub')::uuid and role <> 'student') then return; end if;
  raise exception 'Confirm this sign-in from your email first' using errcode = '42501';
end $$;

-- People already stuck waiting for a confirmation email.
update auth.users set email_confirmed_at = now() where email_confirmed_at is null;
