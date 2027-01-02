<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Before every push: keep server use low

The app was paused on 1 January 2027 for using up Vercel's free processing time (Fluid Active CPU), and Cloudflare's free plan allows only 10 ms of processing a request (error 1102). Every Claude and every developer checks this before pushing:

1. No repeating server work. No `router.refresh()`, server action or `/api` call on a timer under 60 seconds, and none while the page is hidden. Prefer refreshing when the learner comes back to the tab.
2. Read data from the browser straight from Supabase (RPC or select) where row-level security allows, not through a Next.js route or a server re-render.
3. Do not make `proxy.ts` run on files. New static types go into its matcher's exclusions; new background endpoints that check their own access are excluded too.
4. Pages that show the same thing to everyone stay static. Check the `npm run build` output: a page that turned from static (○) to dynamic (ƒ) needs a reason.
5. Ask for only what the screen needs: parallel queries, no query inside a loop, page long lists.
6. Keep pictures and sounds small (WebP, sized for a phone) and out of server functions.
7. Push finished work in one go, not file by file: every push is a new build on both hosts.
8. After a release, look at the host's usage page. If processing time climbs quickly, find the route and fix it before adding features.

## Carrying on from earlier sessions

Read `docs/HANDOFF.md` before starting work.
