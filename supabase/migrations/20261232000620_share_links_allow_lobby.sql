-- share_link_make accepts lobby links, but the table refused them, so shared games had no preview picture.
alter table public.share_links drop constraint share_links_path_check;
alter table public.share_links add constraint share_links_path_check check (char_length(path) <= 1500 and (path like '/blitz/%' or path like '/flashcards/%' or path ~ '^/lobby/[A-Za-z0-9]{3,12}$'));
