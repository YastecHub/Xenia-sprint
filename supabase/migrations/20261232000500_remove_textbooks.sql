-- Applied to production. Owner's request: remove every medical textbook from the app. The files on Google Drive are not touched.
with books as (select drive_id from public.library_items where kind = 'textbook')
update public.lesson_sections s
set slides = coalesce((select jsonb_agg(e order by o) from jsonb_array_elements(s.slides) with ordinality as x(e, o)
                       where coalesce(e->>'kind', '') <> 'textbook' and coalesce(e->>'id', '') not in (select drive_id from books)), '[]'::jsonb)
where jsonb_typeof(s.slides) = 'array'
  and exists (select 1 from jsonb_array_elements(s.slides) e where e->>'kind' = 'textbook' or e->>'id' in (select drive_id from books));

delete from public.library_progress where item_key like 'textbook-%';
delete from public.library_items where kind = 'textbook';
