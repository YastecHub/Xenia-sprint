"use client";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { PLANS } from "@/lib/pay/plans";

type Paid = { username: string | null; name: string | null; plan: string | null; until: string | null; seen: string | null; trial?: string | null };
let cache: Promise<Paid[]> | null = null, at = 0, life = 60000;
/** One shared read for every badge on the page, refreshed after a minute so "Online now" does not go stale. */
const load = () => {
  if (!cache || Date.now() - at > life) { at = Date.now(); cache = Promise.resolve(supabaseBrowser().rpc("paid_plans")).then((r) => { const l = Array.isArray(r.data) ? (r.data as Paid[]) : []; life = l.length ? 60000 : 1_800_000; return l; })   // students get an empty list: do not ask every minute
    .catch(() => []); }
  return cache;
};

function usePaid(username?: string | null, name?: string | null) {
  const [list, setList] = useState<Paid[]>([]);
  useEffect(() => { let on = true; const read = () => void load().then((l) => { if (on) setList(l); }); read(); const t = setInterval(read, 61000); return () => { on = false; clearInterval(t); }; }, []);
  return list.find((p) => (username && p.username === username) || (!username && name && p.name === name));
}

/** Owner and board viewers only: the plan a learner paid for, or where their free trial stands, above their XP. Everyone else gets an empty list, so nothing shows. */
export function PlanBadge({ username, name }: { username?: string | null; name?: string | null }) {
  const hit = usePaid(username, name);
  if (!hit?.plan) return hit?.trial ? <TrialTag ends={hit.trial} /> : null;
  const plan = PLANS.find((p) => p.id === hit.plan);
  const until = hit.until ? new Date(hit.until).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "";
  return <span title={`Paid: ${plan?.name ?? hit.plan} until ${until}`} className="inline-flex items-center rounded-md px-1.5 text-[10px] font-black uppercase leading-4" style={{ background: `linear-gradient(135deg, ${plan?.c1 ?? "#FFE68A"}, ${plan?.c2 ?? "#F2B800"})`, color: "#111" }}>{plan?.name ?? hit.plan}</span>;
}

/** "Trial 2d" in red for the last three days, grey before that and once it is over. */
function TrialTag({ ends }: { ends: string }) {
  const days = Math.max(0, Math.ceil((new Date(ends).getTime() - Date.now()) / 86400000));
  const soon = days > 0 && days <= 3;
  return <span title={`Free trial ${days ? "ends" : "ended"} ${new Date(ends).toLocaleString("en-GB")}`} className={`inline-flex items-center whitespace-nowrap rounded-md border px-1.5 text-[10px] font-black uppercase leading-4 ${soon ? "" : "border-line bg-snow text-muted"}`} style={soon ? { background: "#FFE1E1", borderColor: "#FF9B9B", color: "#B3261E" } : undefined}>{days ? `Trial ${days}d` : "Trial over"}</span>;
}

/** Super admin only: green "Online now", or how long ago, shown under the XP. */
export function SeenTag({ username, name }: { username?: string | null; name?: string | null }) {
  const hit = usePaid(username, name);
  if (!hit?.seen) return null;
  const t = `Last online ${new Date(hit.seen).toLocaleString("en-GB")}`;
  if (Date.now() - new Date(hit.seen).getTime() < 3 * 60000) return <span className="inline-flex items-center gap-1 text-[11px] font-black" style={{ color: "#1E9E4B", textShadow: "0 0 8px rgba(88,204,2,.75)" }} title={t}><span className="size-2 rounded-full" style={{ background: "#58CC02", boxShadow: "0 0 6px #58CC02" }} />Online now</span>;
  return <span className="text-[11px] font-black text-muted tabular-nums" title={t}>{ago(hit.seen)}</span>;
}

/** "30m ago", "5h ago", "3d ago". */
function ago(iso: string) {
  const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (m < 60) return `${m}m ago`;
  if (m < 60 * 24) return `${Math.round(m / 60)}h ago`;
  return `${Math.round(m / 1440)}d ago`;
}
