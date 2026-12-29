-- Course champions follow the level: 100 level and JUPEB compete for Physics, Chemistry and Biology (Zoology counts as Biology); medical students keep Anatomy, Physiology and Biochemistry.
create or replace function public._award_leaders(p_lo timestamptz, p_hi timestamptz, p_strict boolean)
returns table(award text, ord integer, user_id uuid, value numeric, rk bigint)
language sql stable security definer set search_path = public as $$
  with d as (select (p_lo at time zone 'Africa/Lagos')::date a, ((p_hi - interval '1 second') at time zone 'Africa/Lagos')::date b),
  ok as (select p.id from profiles p, d where p.status = 'active'
      and not exists (select 1 from user_roles u where u.user_id = p.id and u.role::text <> 'student')
      and (not p_strict or (p.created_at <= now() - interval '14 days'
        and exists (select 1 from subscriptions s where s.user_id = p.id and s.period_end > now())
        and public._hidden_seconds(p.id, p_lo, p_hi) <= 259200
        and public._kept_streak(p.id, d.a, d.b)
        and not exists (select 1 from level_changes lc where lc.user_id = p.id and lc.at >= p_lo and lc.at < p_hi)))),
  ans as (select l.user_id, count(*) n, avg(l.correct::int) acc, avg(l.ms) filter (where l.correct) ms
      from answer_log l where l.is_first and l.created_at >= p_lo and l.created_at < p_hi group by 1),
  course as (select e.user_id,
        case c.slug when 'anatomy' then 'anatomy' when 'physiology' then 'physiology' when 'biochemistry' then 'biochemistry'
          when 'l100-physics' then 'physics' when 'jupeb-physics' then 'physics'
          when 'l100-chemistry' then 'chemistry' when 'jupeb-chemistry' then 'chemistry'
          when 'l100-biology' then 'biology' when 'l100-zoology' then 'biology' when 'jupeb-biology' then 'biology' end award,
        sum(e.amount) xp
      from xp_events e join courses c on c.id = e.course_id
      where c.slug in ('anatomy','physiology','biochemistry','l100-physics','jupeb-physics','l100-chemistry','jupeb-chemistry','l100-biology','l100-zoology','jupeb-biology')
        and e.created_at >= p_lo and e.created_at < p_hi group by 1, 2),
  m as (
    select 'referrer' award, 1 ord, r.referrer user_id, count(*)::numeric value, max(r.created_at) tie, count(*)::numeric k from referrals r
      where r.created_at >= p_lo and r.created_at < p_hi and exists (select 1 from lesson_progress lp where lp.user_id = r.referee and lp.completed_at < p_hi)
      group by r.referrer having count(*) >= 3
    union all select 'sharpshooter', 2, a.user_id, round(a.acc * 100, 1), null, a.acc * 1000000 + a.n from ans a where a.n >= 200
    union all select 'marathoner', 3, u.user_id, sum(u.minutes), null, sum(u.minutes) from usage_minutes u, d where u.day between d.a and d.b group by u.user_id having sum(u.minutes) > 0
    union all select 'explorer', 4, lp.user_id, count(*), max(lp.completed_at), count(*) from lesson_progress lp where lp.completed_at >= p_lo and lp.completed_at < p_hi group by lp.user_id
    union all select 'speedster', 5, a.user_id, round((a.ms / 1000)::numeric, 1), null, -a.ms from ans a where a.n >= 100 and a.acc >= 0.8
    union all select c.award, case c.award when 'anatomy' then 6 when 'physiology' then 7 when 'biochemistry' then 8 when 'physics' then 9 when 'chemistry' then 10 else 11 end,
        c.user_id, sum(c.xp), null, sum(c.xp) from course c where c.award is not null group by c.award, c.user_id having sum(c.xp) > 0)
  select m.award, m.ord, m.user_id, m.value, row_number() over (partition by m.award order by m.k desc, m.tie asc nulls last, m.user_id)
  from m join ok on ok.id = m.user_id $$;

-- month_winners lists the three new keys after the medical ones (applied live with a one-line replace of the ordering array).
--   array['referrer','sharpshooter','marathoner','explorer','speedster','anatomy','physiology','biochemistry','physics','chemistry','biology']
