-- Glossary-style quiz questions (term/definition matching) had wrong options picked at random from the whole lesson,
-- so the answer could be found by category alone. _tricky_options(lesson) replaces the wrong options with the most similar
-- terms/definitions from the same lesson (trigram similarity), only for questions whose wrong options all come from that
-- lesson's own pool (the template signature). Old text is saved in question_quality_bak (note: 'tricky options pass ...').
-- Applied live to every MBBS lesson on 2026-12-29. Re-running is safe: questions already in question_quality_bak are skipped.
create extension if not exists pg_trgm with schema extensions;
-- function body: see the live database (public._tricky_options); mirrored in docs/tricky-options.md
