"use client";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { PLANS } from "@/lib/pay/plans";

type Paid = { username: string | null; name: string | null; plan: string; until: string };
let cache: Promise<Paid[]> | null = null;
const load = () => (cache ??= Promise.resolve(supabaseBrowser().rpc("paid_plans")).then((r) => (Array.isArray(r.data) ? (r.data as Paid[]) : [])).catch(() => []));

/** Super admin only: a small tag beside a paying learner showing the plan they paid for. Everyone else gets an empty list, so nothing shows. */
export function PaidTag({ username, name }: { username?: string | null; name?: string | null }) {
  const [list, setList] = useState<Paid[]>([]);
  useEffect(() => { let on = true; void load().then((l) => { if (on) setList(l); }); return () => { on = false; }; }, []);
  const hit = list.find((p) => (username && p.username === username) || (!username && name && p.name === name));
  if (!hit) return null;
  const plan = PLANS.find((p) => p.id === hit.plan);
  const until = new Date(hit.until).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  return (<span title={`Paid: ${plan?.name ?? hit.plan} until ${until}`} className="shrink-0 inline-flex items-center gap-1 rounded-md px-1.5 text-[10px] font-black uppercase leading-4" style={{ background: `linear-gradient(135deg, ${plan?.c1 ?? "#FFE68A"}, ${plan?.c2 ?? "#F2B800"})`, color: "#111" }}>{plan?.name ?? hit.plan}<span style={{ opacity: .6 }}>to {until}</span></span>);
}
