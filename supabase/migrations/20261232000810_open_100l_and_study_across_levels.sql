-- 100 level opens to everyone. A learner can add subjects from any other open level for personal study:
-- they earn no XP there and never appear on that level's board.
alter table public.course_enrollments add column if not exists picked boolean not null default false;

-- picked = added on purpose from another level. Set by the database so every enrol path gets it right.
create or replace function public._enrol_picked() returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  new.picked := coalesce((select c.track from courses c where c.id = new.course_id)
                         <> (select coalesce(p.track, 'mbbs') from profiles p where p.id = new.user_id), false);
  return new;
end $$;
drop trigger if exists enrol_picked on public.course_enrollments;
create trigger enrol_picked before insert on public.course_enrollments for each row execute function public._enrol_picked();

-- Medical students' existing extras stay visible. Leftover medicine enrolments on 100 level accounts stay hidden until added again.
update public.course_enrollments e set picked = true from public.courses c, public.profiles p
  where c.id = e.course_id and p.id = e.user_id and p.track = 'mbbs' and c.track <> 'mbbs';

drop policy courses_track on public.courses;
create policy courses_track on public.courses as restrictive for select using (
  track = (select public.my_track())
  or exists (select 1 from public.course_enrollments e join public.tracks t on t.id = courses.track
             where e.course_id = courses.id and e.user_id = (select auth.uid()) and e.picked and t.open));

create or replace function public._cbt_ok(p_module uuid) returns boolean language sql stable security definer set search_path to 'public' as $$
  select public.has_access() and exists (select 1 from modules m join courses c on c.id = m.course_id
    where m.id = p_module and (m.status = 'published' or public._preview()) and (c.track = public.my_track()
      or exists (select 1 from course_enrollments e join tracks t on t.id = c.track where e.course_id = c.id and e.user_id = auth.uid() and e.picked and t.open))) $$;

create or replace function public.other_subjects() returns jsonb language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'title', c.title, 'level', t.title, 'level_id', t.id,
      'codes', (select coalesce(jsonb_agg(jsonb_build_object('code', m.code, 'semester', m.semester) order by m.semester, m.code), '[]'::jsonb)
                from modules m where m.course_id = c.id and m.status = 'published')) order by t.position, c.position), '[]'::jsonb)
  from courses c join tracks t on t.id = c.track
  where auth.uid() is not null and c.status = 'published' and t.open and c.track <> public.my_track()
    and not exists (select 1 from course_enrollments e where e.course_id = c.id and e.user_id = auth.uid() and e.picked) $$;

create or replace function public.add_other_subject(p_course uuid) returns void language plpgsql security definer set search_path to 'public' as $$
begin
  if auth.uid() is null or not exists (select 1 from profiles where id = auth.uid() and status = 'active') then raise exception 'sign in first'; end if;
  if not exists (select 1 from courses c join tracks t on t.id = c.track where c.id = p_course and c.status = 'published' and t.open) then raise exception 'not available'; end if;
  insert into course_enrollments(user_id, course_id) values (auth.uid(), p_course)
    on conflict (user_id, course_id) do update set picked = true;
end $$;

-- A subject from another level is for personal study: no XP is recorded for it at all.
create or replace function public._xp_ladder() returns trigger language plpgsql security definer set search_path to 'public' as $$
declare mine text; theirs text;
begin
  if new.reason = 'month_prize' then new.track := 'bonus'; return new; end if;
  select coalesce(track, 'mbbs') into mine from profiles where id = new.user_id;
  select track into theirs from courses where id = new.course_id;
  if theirs is not null and theirs <> mine then return null; end if;
  new.track := mine;
  return new;
end $$;

update public.tracks set open = true where id = '100l';
