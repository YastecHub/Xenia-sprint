-- Publish buttons must not bring back questions that were deliberately hidden (flashcard_q_hidden_bak).
do $do$
declare f text; d text;
begin
  foreach f in array array['public.publish_all_drafts()','public.publish_module_drafts(uuid)','public.publish_module(uuid)'] loop
    d := pg_get_functiondef(f::regprocedure);
    if d like '%flashcard_q_hidden_bak%' then continue; end if;
    d := replace(d, 'q.status in (''draft'',''in_review'',''approved'')',
      'q.status in (''draft'',''in_review'',''approved'') and not exists (select 1 from public.flashcard_q_hidden_bak h where h.question_id = q.id)');
    d := replace(d, 'update questions set status = ''published'' where status in (''draft'',''in_review'',''approved'')',
      'update questions set status = ''published'' where status in (''draft'',''in_review'',''approved'') and not exists (select 1 from public.flashcard_q_hidden_bak h where h.question_id = questions.id)');
    execute d;
  end loop;
end $do$;
