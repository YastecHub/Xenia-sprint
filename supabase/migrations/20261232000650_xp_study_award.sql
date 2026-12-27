-- XP for studying: finish a section (3), finish a video (5), study a slide deck (3). Each item pays once per learner.
-- Reading, watching and slides together are capped at 15 XP a day; the overall daily cap still applies.
create or replace function public._study_award(p_uid uuid, p_course uuid, p_amount int, p_reason text, p_src uuid, p_key text, p_at timestamptz default now(), p_capped boolean default true)
returns int language plpgsql security definer set search_path = public as $$
declare v_amt int := p_amount; v_today int; n int;
begin
  if p_amount is null or p_amount <= 0 then return 0; end if;
  if p_capped then
    select coalesce(sum(amount), 0) into v_today from public.xp_events
     where user_id = p_uid and reason in ('section_done', 'video_done', 'slides_done') and public.local_day(created_at) = public.local_day(now());
    v_amt := least(p_amount, greatest(15 - v_today, 0));
    if v_amt <= 0 then return 0; end if;
  end if;
  insert into public.xp_events (user_id, course_id, amount, reason, source_type, source_id, idempotency_key, created_at)
  values (p_uid, p_course, v_amt, p_reason, 'study', p_src, p_key, p_at) on conflict (idempotency_key) do nothing;
  get diagnostics n = row_count;
  return case when n = 1 then v_amt else 0 end;
end $$;

