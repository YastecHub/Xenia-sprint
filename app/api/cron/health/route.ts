export const dynamic = "force-dynamic";

let at = 0, last = { ok: true, ms: 0 };

/** For an uptime service: 200 when the app and its database answer, 503 when the database is down or takes over 5 seconds.
 *  Shows no data and needs no sign-in. Asks the database at most once every 30 seconds per server, so calling it often costs nothing. */
export async function GET() {
  if (Date.now() - at > 30_000) {
    const start = Date.now();
    let ok = false;
    try {
      const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
      const r = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/rpc/has_access`, { method: "POST", headers: { apikey: key, "Content-Type": "application/json" }, body: "{}", cache: "no-store", signal: AbortSignal.timeout(5000) });
      await r.arrayBuffer();
      ok = r.status < 500;   // a refusal still means that the database answered
    } catch { /* no answer in time */ }
    last = { ok, ms: Date.now() - start }; at = Date.now();
    if (!ok) console.error("health: database did not answer", last.ms);
  }
  return Response.json({ status: last.ok ? "ok" : "down", database_ms: last.ms }, { status: last.ok ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
