-- Admin view of the referral programme: one row per referrer with how many joined, how many paid,
-- what is waiting to be used, and what their next month costs after the referral discount.
create or replace function public.admin_referrals()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_staff() then raise exception 'forbidden'; end if;
  return jsonb_build_object(
    'totals', jsonb_build_object(
      'referrals', (select count(*) from referrals),
      'paid', (select count(*) from referrals where paid_at is not null),
      'waiting', (select count(*) from referrals where paid_at is not null and used_at is null),
      'referrers', (select count(distinct referrer) from referrals),
      'free_now', (select count(*) from referral_free where free_until > now())),
    'rows', coalesce((select jsonb_agg(x order by (x->>'paid')::int desc, (x->>'joined')::int desc) from (
      select jsonb_build_object(
        'id', p.id, 'name', coalesce(nullif(p.display_name,''), p.username), 'code', p.username,
        'joined', count(*), 'paid', count(r.paid_at),
        'waiting', count(*) filter (where r.paid_at is not null and r.used_at is null),
        'used', count(r.used_at),
        'month_price', (select _plan_naira('bronze', _class_rate(p.id))),
        'off', (select x.off from _ref_price(p.id, 'bronze') x),
        'next_pay', (select x.naira from _ref_price(p.id, 'bronze') x),
        'free_until', (select free_until from referral_free f where f.user_id = p.id and f.free_until > now()),
        'friends', jsonb_agg(jsonb_build_object('name', coalesce(nullif(q.display_name,''), q.username), 'paid', r.paid_at is not null, 'joined', r.created_at) order by r.created_at desc)) x
      from referrals r join profiles p on p.id = r.referrer join profiles q on q.id = r.referee
      group by p.id, p.display_name, p.username) t), '[]'::jsonb));
end $$;
revoke all on function public.admin_referrals() from public, anon;
grant execute on function public.admin_referrals() to authenticated;

create or replace function public.admin_money_summary()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_staff() then raise exception 'forbidden'; end if;
  return jsonb_build_object(
    'sub_paid', (select count(*) from sub_payments where status = 'completed'),
    'sub_kobo', (select coalesce(sum(amount_kobo),0) from sub_payments where status = 'completed'),
    'sub_30d_kobo', (select coalesce(sum(amount_kobo),0) from sub_payments where status = 'completed' and paid_at > now() - interval '30 days'),
    'new_7d', (select count(*) from profiles p join auth.users u on u.id = p.id where u.created_at > now() - interval '7 days'));
end $$;
revoke all on function public.admin_money_summary() from public, anon;
grant execute on function public.admin_money_summary() to authenticated;
