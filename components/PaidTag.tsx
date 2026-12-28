"use client";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { PLANS } from "@/lib/pay/plans";

type Paid = { username: string | null; name: string | null; plan: string | null; until: string | null; seen: string | null };
let cache: Promise<Paid[]> | null = null;
const load = () => (cache ??= Promise.resolve(supabaseBrowser().rpc("paid_plans")).then((r) => (Array.isArray(r.data) ? (r.data as Paid[]) : [])).catch(() => []));

/** Super admin only: a small tag beside a paying learner showing the plan they paid for. Everyone else gets an empty list, so nothing shows. */
export function PaidTag({ username, name }: { username?: string | null; name?: string | null }) {
  const [list, setList] = useState<Paid[]>([]);
  useEffect(() => { let on = true; void load().then((l) => { if (on) setList(l); }); return () => { on = false; }; }, []);
  const hit = list.find((p) => (username && p.username === username) || (!username && name && p.name === name));
  if (!hit) return null;
  const plan = hit.plan ? PLANS.find((p) => p.id === hit.plan) : undefined;
  const until = hit.until ? new Date(hit.until).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "";
  return (<>
    {hit.plan && <span title={`Paid: ${plan?.name ?? hit.plan} until ${until}`} className="shrink-0 inline-flex items-center rounded-md px-1.5 text-[10px] font-black uppercase leading-4" style={{ background: `linear-gradient(135deg, ${plan?.c1 ?? "#FFE68A"}, ${plan?.c2 ?? "#F2B800"})`, color: "#111" }}>{plan?.name ?? hit.plan}</span>}
    {hit.seen && (Date.now() - new Date(hit.seen).getTime() < 3 * 60000
      ? <span className="shrink-0 inline-flex items-center gap-1 rounded-full px-2 text-[10px] font-black uppercase leading-4 text-white" style={{ background: "#58CC02" }} title={`Last online ${new Date(hit.seen).toLocaleString("en-GB")}`}><span className="size-1.5 rounded-full bg-white" />Online now</span>
      : <span className="shrink-0 text-[11px] font-black text-muted tabular-nums" title={`Last online ${new Date(hit.seen).toLocaleString("en-GB")}`}>{ago(hit.seen)}</span>)}
  </>);
}

/** "now", "30m ago", "5h ago", "3d ago". */
function ago(iso: string) {
  const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (m < 3) return "online now";
  if (m < 60) return `${m}m ago`;
  if (m < 60 * 24) return `${Math.round(m / 60)}h ago`;
  return `${Math.round(m / 1440)}d ago`;
}
