import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { gameOf } from "@/lib/lobbyGames";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** What link previews (WhatsApp, Telegram, X, Facebook) read. People opening the link are sent on to the real page. */
export async function GET(req: NextRequest, ctx: { params: Promise<{ kind: string; key: string }> }) {
  const { kind, key } = await ctx.params;
  const origin = req.nextUrl.origin;
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
  let extra = "", gid = "", by = "", av = "", og = "blitz", title = "Xenia Sprint", desc = "Practice for your exams with friends.", target = "/";
  if (kind === "s" && /^[A-Za-z0-9]{3,16}$/.test(key)) {
    const { data } = await sb.rpc("share_link_peek", { p_code: key }) as { data: { path?: string; label?: string; by?: string; avatar?: string } | null };
    by = data?.by ?? ""; av = data?.avatar ?? ""; const path = data?.path ?? ""; const label = data?.label ?? "A quiz for you";
    og = path.startsWith("/flashcards") ? "flashcards" : path.startsWith("/lobby") ? "game" : path.startsWith("/notes") || path.startsWith("/planner/notes") ? "notes" : path.startsWith("/planner") ? "timetable" : "blitz";
    const part = label.split("|");
    if (path.startsWith("/lobby") && part.length >= 5) {   // game|host|module|players|host picture
      gid = part[0].replace(/[^a-z_]/g, ""); const [, host, module, players, ...face] = part;
      title = `${host} invites you to ${gameOf(gid).name}`;
      extra = `&h=${encodeURIComponent(host)}&m=${encodeURIComponent(module)}&p=${encodeURIComponent(players)}&ha=${encodeURIComponent(face.join("|"))}&code=${encodeURIComponent(path.split("/")[2] ?? "")}`;
    } else if (path.startsWith("/lobby") && part.length > 1) { gid = part[0].replace(/[^a-z_]/g, ""); title = part.slice(1).join("|"); } else title = label; desc = og === "flashcards" ? "Open these flashcards on Xenia Sprint." : og === "game" ? "Join this live game on Xenia Sprint." : "Try this on Xenia Sprint."; target = `/s/${key}`;
  } else if (kind === "invite" && /^[A-Za-z0-9_.-]{1,30}$/.test(key)) {
    const { data } = await sb.rpc("invite_peek", { p_username: key }) as { data: { name?: string; avatar?: string } | null };
    by = data?.name ?? ""; av = data?.avatar ?? ""; og = "invite"; title = `${data?.name ?? "A friend"} invites you to Xenia Sprint`; desc = "Join my Xenia Sprint and get 20% off: ₦1,280 instead of ₦1,600 for your first month."; target = `/invite/${key}`;
  } else if (kind === "join" && /^.{4,20}$/.test(key)) {
    let code = key; try { code = decodeURIComponent(key); } catch { /* keep as typed */ }
    const { data } = await sb.rpc("class_peek", { p_code: code }) as { data: { name?: string } | null };
    if (!data?.name) return NextResponse.redirect(new URL("/", req.url));
    og = "class"; gid = ""; extra = `&c=${encodeURIComponent(code)}`; title = `Join ${data.name} on Xenia Sprint`; desc = "Study together and see the class leaderboard."; target = `/join/${encodeURIComponent(code)}`;
  } else return NextResponse.redirect(new URL("/", req.url));
  const img = `${origin}/og/${og}?t=${encodeURIComponent(title)}&by=${encodeURIComponent(by)}&av=${encodeURIComponent(av)}${gid ? `&g=${gid}` : ""}${extra}${og === "invite" ? `&c=${encodeURIComponent(key)}` : ""}`;
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><meta property="og:type" content="website"><meta property="og:site_name" content="Xenia Sprint"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${esc(img)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${esc(img)}"><meta name="twitter:title" content="${esc(title)}"></head><body><a href="${esc(origin + target)}">${esc(title)}</a></body></html>`;
  return new NextResponse(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300" } });
}
