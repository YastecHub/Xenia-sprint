-- Applied to the project on 2027-01-02.
-- The super admin's feed also lists everything else people do (grouped by person, kind and day).
-- A lobby with no module or topics picked now takes questions from the host's own level only.
do $m$
declare d text;
begin
  d := pg_get_functiondef('public.friend_feed()'::regprocedure);
  if position('Finished flashcards' in d) = 0 then
    d := replace(d, ') u order by u.x->>''at'' desc limit 120) s)', $q$
    union all
    select jsonb_build_object('hidden', not (coalesce(p.show_on_leaderboards, true) and coalesce(p.share_feed, true)), 'name', p.display_name, 'avatar', p.avatar, 'username', p.username, 'kind', 'activity',
        'text', case e.reason when 'quiz_complete' then 'Finished a quiz' when 'practice_done' then 'Finished a practice quiz' when 'section_done' then 'Finished a section' when 'slides_done' then 'Read notes or slides'
          when 'video_done' then 'Watched a video' when 'cards_done' then 'Finished flashcards' when 'lobby_game' then 'Played a game' when 'match_madness' then 'Played Match Madness'
          when 'exam_done' then 'Sat a mock exam' when 'review' then 'Reviewed a lesson' when 'legendary' then 'Passed a Legendary' else 'Tried a Legendary' end
          || case when count(*) > 1 then ' (' || count(*) || ' times)' else '' end,
        'at', max(e.created_at), 'key', 'x:' || p.id || ':' || e.reason || ':' || e.created_at::date)
      from xp_events e join profiles p on p.id = e.user_id
      where public._is_super() and e.created_at > now() - interval '3 days'
        and e.reason in ('quiz_complete','practice_done','section_done','slides_done','video_done','cards_done','lobby_game','match_madness','exam_done','review','legendary','legendary_try')
      group by p.id, e.reason, e.created_at::date
    ) u order by u.x->>'at' desc limit (case when public._is_super() then 300 else 120 end)) s)$q$);
    execute d;
  end if;

  d := pg_get_functiondef('public.lobby_start(text)'::regprocedure);
  if position('public.my_track()' in d) = 0 then
    d := replace(d, '(l.module_code is null or m.code = l.module_code)',
      '(l.module_code is null or m.code = l.module_code) and (l.module_code is not null or l.lessons is not null or m.course_id in (select co.id from courses co where co.track = public.my_track()))');
    execute d;
  end if;
end $m$;
