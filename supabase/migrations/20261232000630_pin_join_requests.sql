-- Unanswered class applications stay at the top of the list and in the bell count, however many newer alerts arrive.
create or replace function public._pending_join_notifs() returns setof public.notifications language sql stable security definer set search_path = public as $$
  select distinct on (n.request_id) n.* from notifications n join join_requests r on r.id = n.request_id and r.status = 'pending'
  where n.user_id = auth.uid() and n.kind = 'join_request' order by n.request_id, n.created_at desc $$;
revoke all on function public._pending_join_notifs() from public, anon, authenticated;

create or replace function public.my_notifications() returns jsonb language sql stable security definer set search_path = public as $$
  with p0 as (select * from public._pending_join_notifs()),
  rest as (select * from notifications where user_id = auth.uid() and (request_id is null or kind <> 'join_request' or request_id not in (select request_id from p0))
           order by created_at desc limit 50),
  n as (select 1 pin, * from p0 union all select 0 pin, * from rest)
  select jsonb_build_object(
    'items', coalesce((select jsonb_agg(jsonb_build_object('id',n.id,'kind',n.kind,'title',n.title,'body',n.body,'link',n.link,'request_id',n.request_id,'read',n.read,'created_at',n.created_at,
        'actor_name',p.display_name,'actor_username',p.username,'actor_avatar',p.avatar,'cohort_id',n.cohort_id) order by n.pin desc, n.created_at desc) from n left join profiles p on p.id=n.actor_id),'[]'::jsonb),
    'classes', coalesce((select jsonb_object_agg(c.id::text, jsonb_build_object('name',c.name,'avatar',c.avatar)) from cohorts c where c.id in (select cohort_id from n where cohort_id is not null)),'{}'::jsonb));
$$;

create or replace function public.my_unread_notifications() returns jsonb language sql stable security definer set search_path = public as $$
  with n as (select * from public._pending_join_notifs()
    union all select * from notifications where user_id = auth.uid() and not read and kind <> 'join_request' and created_at > now() - interval '2 days')
  select coalesce(jsonb_agg(jsonb_build_object('id',n.id,'title',n.title,'body',n.body,'link',n.link,'actor_avatar',p.avatar,'actor_name',p.display_name,'cohort_id',n.cohort_id) order by n.created_at),'[]'::jsonb)
  from n left join profiles p on p.id=n.actor_id;
$$;
