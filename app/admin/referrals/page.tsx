import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { Stat } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Referrals" };
type Row = { id: string; name: string; code: string; joined: number; paid: number; waiting: number; used: number; month_price: number; off: number; next_pay: number; free_until: string | null; friends: { name: string; paid: boolean; joined: string }[] };
type D = { totals: { referrals: number; paid: number; waiting: number; referrers: number; free_now: number }; rows: Row[] };
const naira = (n: number) => `₦${n.toLocaleString("en-US")}`;

export default async function Referrals() {
  const sb = await supabaseServer();
  const { data, error } = await sb.rpc("admin_referrals");
  if (error) redirect("/admin");
  const d = data as D;
  return (<div className="space-y-5">
    <div><h1 className="text-2xl font-black">Referrals</h1>
      <p className="text-sm font-semibold text-muted">Who invited whom, who has paid, and what each person pays next month after their discount.</p></div>
    <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
      <Stat label="People who invited" value={d.totals.referrers} /><Stat label="Friends joined" value={d.totals.referrals} />
      <Stat label="Friends who paid" value={d.totals.paid} /><Stat label="Discounts waiting" value={d.totals.waiting} /><Stat label="Free months now" value={d.totals.free_now} />
    </div>
    <ul className="space-y-3">
      {d.rows.map((r) => (<li key={r.id} className="card !p-0 overflow-hidden">
        <details>
          <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
            <span className="min-w-0 flex-1"><b className="block truncate">{r.name}</b><span className="text-xs font-semibold text-muted">code {r.code}</span></span>
            <span className="grid grid-cols-4 gap-4 text-center text-xs font-black uppercase tracking-wide text-muted">
              <span><b className="block text-base text-ink">{r.joined}</b>joined</span>
              <span><b className="block text-base text-ink">{r.paid}</b>paid</span>
              <span><b className="block text-base text-ink">{r.waiting}</b>waiting</span>
              <span><b className="block text-base text-ink">{naira(r.next_pay)}</b>pays next</span>
            </span>
          </summary>
          <div className="space-y-2 border-t-2 border-line bg-snow px-4 py-3 text-sm">
            <p className="font-semibold">A month costs {naira(r.month_price)}. Discount from friends who paid: <b>{naira(r.off)}</b>. Next payment: <b>{naira(r.next_pay)}</b>.
              {r.used > 0 && <> Discounts already used: {r.used}.</>}
              {r.free_until && <> Free until <b>{new Date(r.free_until).toLocaleDateString("en-GB")}</b>.</>}</p>
            <ul className="grid gap-1 sm:grid-cols-2">{r.friends.map((f, i) => (<li key={i} className="flex justify-between rounded-xl bg-paper px-3 py-1.5">
              <span className="truncate font-semibold">{f.name}</span><span className={`text-xs font-black ${f.paid ? "text-ok" : "text-muted"}`}>{f.paid ? "Paid" : "Not paid yet"}</span></li>))}</ul>
          </div>
        </details>
      </li>))}
      {d.rows.length === 0 && <li className="text-muted font-semibold">No referrals yet.</li>}
    </ul>
  </div>);
}
