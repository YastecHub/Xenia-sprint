-- Board viewers also see when an unpaid learner's free trial ends. Paid learners and staff get no trial date.
do $$
declare d text := pg_get_functiondef('public.paid_plans'::regproc);
begin
  execute replace(d, '''seen'', ls.t', '''seen'', ls.t, ''trial'', case when s.period_end > now()
          or exists (select 1 from sub_payments sp where sp.user_id = p.id and sp.status = ''completed'')
          or exists (select 1 from user_roles r where r.user_id = p.id and r.role::text <> ''student'') then null else public._trial_end(p.id) end');
end $$;
