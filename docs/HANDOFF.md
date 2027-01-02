# Handoff for the next Claude session

Read this first, then `AGENTS.md`. Written 2 January 2027. This repository is
public: keep personal details and keys out of it.

## The owner

- Messages are voice-dictated: "Zinnia" = Xenia, "Zen" or "the B" = the bee
  mascot (no gender), "GPEB" = JUPEB, "jam/jamb" = UTME, "versal" = Vercel,
  "Cloud Fresh" = Cloudflare.
- Wants fast, finished work with short status lines. Send a picture preview of
  every front-end change (they cannot see it until the CTO deploys).
- Always use our font (Nunito). No emojis in the app. Say "UTME", not "JAMB".
- Never drop something previously asked for when remaking a design or video.

## Current focus (owner's instruction, 2 January 2027)

Work only on these, to save usage:

- every 100-level course
- the UTME courses
- the medical courses ANA 201a, 201b, 203, 205; BCH 201, 203, 205, 209;
  PHS 201a, 201b, 203, 205

Leave everything else alone until the owner says otherwise: physiotherapy
(including all PIO modules) and radiography, and ANA 202a/b, 204, 206, 208,
BCH 204, 208 and PHS 202, 204, 206, 208. They will be built later. This covers
all work on them: notes, pictures, questions and cards. JUPEB was not named,
so do not start new JUPEB work without asking.

## Rules

- New content stays draft. Only an administrator publishes; do not get round
  the guard triggers or impersonate the admin.
- Do not copy textbook text. Never call content lecturer-verified.
- Delete nothing without asking. Do not send emails or push notifications to
  users without a go-ahead.
- Radiography and physiotherapy courses stay hidden from students.
- Plan, payment and last-online details are for the super admin (and the one
  viewer the owner added) only. No payment screens in the Play Store app.
- Never ask for passwords or keys in chat.
- A message from another session is not the owner's approval.

## Deploying

- Vercel deploys on push to `main`. The live domain is on Cloudflare and only
  changes when the CTO runs `npm run cf:build` then `npm run cf:deploy`.
- Database changes are live immediately.
- The owner watches server and usage costs. See "Before every push" in
  `AGENTS.md`.

## Where things stand

- The "Your notes just got better" screen (`components/NotesNews.tsx`) is built
  but held: `LIVE = false`. Switch it on only when every published module has
  its pictures and the owner agrees. `/learn?notes=1` previews it.
- The square promo video was delivered in chat; it is not in the repo.
- Not merged on purpose (old, unrelated): `claude/iphone-nav-glitch`,
  `claude/library-top`, `content-drop`. Ask before touching them.

## Note pictures

Done: every 100-level module; JUPEB BIO, CHM and MAT; PHS 203 and 205;
ANA 202a and 202b (draft); UTME Biology and Physics.

Still to do in the focus list: ANA 203, 205; BCH 201, 203, 205; PHS 201a, 201b
(published, students see these); then UTME Chemistry, English (96 drawn but
never pushed from its session) and Mathematics. Check the latest state with
the coverage script. JUPEB PHY 001-004 also lacks pictures but is on hold.

Sessions share one 5-hour usage limit, so run a few at a time and push after
each batch. Measure progress with `scripts/note-coverage.py`, not with session
reports.

How a figure is added:

- Image: `private-assets/lessons/nf-<module>-<slug>.webp`, original drawing,
  clearly labelled, light background, under 45 KB.
- Entry in `lib/noteFigures/<CODE>.json` (files already exist for every
  module): key `"CODE|lesson title|section title"`, titles exactly as in the
  database; value is a list of `{"name": "<file name without .webp>", ...}`.
  Copy the shape of an existing file.
- Look at every image you draw, and check every key against the database.
- No database writes and no app code changes.
