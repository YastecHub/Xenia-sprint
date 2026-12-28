-- One-time "pay less before your free week ends" offer. Shown once per learner; the lower price holds until the free period ends.
create table if not exists public.promo_seen (user_id uuid not null references auth.users(id) on delete cascade, promo text not null, seen_at timestamptz not null default now(), primary key (user_id, promo));
alter table public.promo_seen enable row level security;
drop policy if exists promo_seen_own on public.promo_seen;
create policy promo_seen_own on public.promo_seen for select to authenticated using (user_id = auth.uid());

-- The offer price for a learner, or null when there is none (never saw it, already paid, free period over).
create or replace function public._promo_price(p_user uuid) returns integer language sql stable security definer set search_path to 'public' as $$
  select case when exists (select 1 from promo_seen where user_id = p_user and promo = 'welcome_pay')
               and not exists (select 1 from sub_payments where user_id = p_user and status = 'completed')
               and _trial_end(p_user) > now()
         then case when _class_rate(p_user) then 640 else 800 end end $$;

-- What to show on opening the app: only to a learner still in the free period, only once.
create or replace function public.promo_offer() returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); p jsonb; c boolean;
begin
  if uid is null then return jsonb_build_object('show', false); end if;
  p := my_plan();
  if p ->> 'state' <> 'trial' then return jsonb_build_object('show', false); end if;
  if exists (select 1 from promo_seen where user_id = uid and promo = 'welcome_pay') then return jsonb_build_object('show', false); end if;
  if exists (select 1 from sub_payments where user_id = uid and status = 'completed') then return jsonb_build_object('show', false); end if;
  c := _class_rate(uid);
  return jsonb_build_object('show', true, 'price', case when c then 640 else 800 end, 'normal', _plan_naira('bronze', c), 'days_left', (p ->> 'days_left')::int);
end $$;

create or replace function public.promo_mark_seen() returns void language sql security definer set search_path to 'public' as $$
  insert into promo_seen(user_id, promo) values (auth.uid(), 'welcome_pay') on conflict do nothing $$;

-- The payment takes the offer price on the one-month plan while the offer holds.
create or replace function public._deal_naira(p_user uuid, p_plan text) returns integer language sql stable security definer set search_path to 'public' as $$
  select least(x.n, coalesce(case when p_plan = 'bronze' then _promo_price(p_user) end, x.n)) from (
  select coalesce(case when p_plan = 'bronze' then (select o.renew_naira from access_overrides o where o.user_id = p_user) end, least(case when d.n is null then b.k else least(b.k, ceil(b.k * (_plan_months(p_plan) - 1)::numeric / _plan_months(p_plan))::int + d.n) end,
               (select r.naira from _ref_price(p_user, p_plan) r))) n
  from (select _plan_naira(p_plan, _class_rate(p_user)) k) b,
       (select min(discount_naira) n from month_prizes where user_id = p_user and reward = 'discount' and used_at is null) d) x $$;
revoke execute on function public._promo_price(uuid) from public, anon, authenticated;

-- Referred learners (a friend's code, not yet paid) get a further 20% off the offer: N640 normal rate, N512 class rate.
create or replace function public._promo_base(p_user uuid) returns integer language sql stable security definer set search_path to 'public' as $$
  select round((case when _class_rate(p_user) then 640 else 800 end)
    * (case when exists (select 1 from referrals where referee = p_user and paid_at is null) then 0.8 else 1 end))::int $$;
create or replace function public._promo_price(p_user uuid) returns integer language sql stable security definer set search_path to 'public' as $$
  select case when exists (select 1 from promo_seen where user_id = p_user and promo = 'welcome_pay')
               and not exists (select 1 from sub_payments where user_id = p_user and status = 'completed')
               and _trial_end(p_user) > now()
         then _promo_base(p_user) end $$;
create or replace function public.promo_offer() returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); p jsonb; c boolean;
begin
  if uid is null then return jsonb_build_object('show', false); end if;
  p := my_plan();
  if p ->> 'state' <> 'trial' then return jsonb_build_object('show', false); end if;
  if exists (select 1 from promo_seen where user_id = uid and promo = 'welcome_pay') then return jsonb_build_object('show', false); end if;
  if exists (select 1 from sub_payments where user_id = uid and status = 'completed') then return jsonb_build_object('show', false); end if;
  c := _class_rate(uid);
  return jsonb_build_object('show', true, 'price', _promo_base(uid), 'normal', _plan_naira('bronze', c), 'days_left', (p ->> 'days_left')::int,
    'referred', exists (select 1 from referrals where referee = uid and paid_at is null));
end $$;
revoke execute on function public._promo_base(uuid), public._promo_price(uuid) from public, anon, authenticated;

-- The offer now stays available (a floating gift) for the whole free period; "seen" tells the app whether to open it by itself.
create or replace function public.promo_offer() returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); p jsonb; c boolean;
begin
  if uid is null then return jsonb_build_object('show', false); end if;
  p := my_plan();
  if p ->> 'state' <> 'trial' then return jsonb_build_object('show', false); end if;
  if exists (select 1 from sub_payments where user_id = uid and status = 'completed') then return jsonb_build_object('show', false); end if;
  c := _class_rate(uid);
  return jsonb_build_object('show', true, 'price', _promo_base(uid), 'normal', _plan_naira('bronze', c), 'days_left', (p ->> 'days_left')::int,
    'referred', exists (select 1 from referrals where referee = uid and paid_at is null),
    'seen', exists (select 1 from promo_seen where user_id = uid and promo = 'welcome_pay'));
end $$;

-- Final rule: a friend's code does not lower the offer further. N800 for everyone, N640 at the class rate.
create or replace function public._promo_base(p_user uuid) returns integer language sql stable security definer set search_path to 'public' as $$
  select case when _class_rate(p_user) then 640 else 800 end $$;
create or replace function public.promo_offer() returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); p jsonb; c boolean;
begin
  if uid is null then return jsonb_build_object('show', false); end if;
  p := my_plan();
  if p ->> 'state' <> 'trial' then return jsonb_build_object('show', false); end if;
  if exists (select 1 from sub_payments where user_id = uid and status = 'completed') then return jsonb_build_object('show', false); end if;
  c := _class_rate(uid);
  return jsonb_build_object('show', true, 'price', _promo_base(uid), 'normal', _plan_naira('bronze', c), 'days_left', (p ->> 'days_left')::int,
    'referred', false, 'seen', exists (select 1 from promo_seen where user_id = uid and promo = 'welcome_pay'));
end $$;

-- Class rate: N640, and N512 once a friend's code is used. Everyone else stays at N800. A code can be used at any time, once.
create or replace function public._promo_base(p_user uuid) returns integer language sql stable security definer set search_path to 'public' as $$
  select case when _class_rate(p_user) then
    case when exists (select 1 from referrals where referee = p_user and paid_at is null) then 512 else 640 end
  else 800 end $$;
-- (promo_offer, invite_accept and my_referrals were updated in the database in the same step; see invite_accept: no 7-day window.)
