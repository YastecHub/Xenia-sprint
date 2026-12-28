import { supabaseServer } from "@/lib/supabase/server";
import { Stat } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Subscriptions" };
type Sub = { name: string; plan: string; period_end: string; active: boolean; auto: boolean; card: string | null; fails: number; paid_kobo: number; payments: number; invited: number; invited_paid: number; next_pay: number };
type Inv = { name: string; code: string; invited: number; paid: number; waiting: number; subscribed: boolean; next_pay: number; month_price: number; free_until: string | null; friends: { name: string; paid: boolean }[] };
type Pay = { name: string; plan: string; months: number; amount_kobo: number; status: string; auto: boolean; ref_off: number | null; at: string };
type D = { totals: Record<string, number> & { by_plan: Record<string, number> }; subscribers: Sub[]; inviters: Inv[]; payments: Pay[] };
const naira = (n: number) => `₦${Math.round(n).toLocaleString("en-US")}`;
const kobo = (n: number) => naira(n / 100);
const day = (s: string) => new Date(s).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const H = ({ children, sub }: { children: React.ReactNode; sub?: string }) => (<div><h2 className="text-lg font-black">{children}</h2>{sub && <p className="text-sm font-semibold text-muted">{sub}</p>}</div>);

export default async function Subscriptions() {
  const sb = await supabaseServer();
  const { data, error } = await sb.rpc("admin_subscriptions");
  if (error || !data) return <div className="card font-semibold">The subscription report could not load: {error?.message ?? "no data"}.</div>;
  const d = data as D; const t = d.totals;
  const pct = t.invited ? Math.round((100 * t.invited_paid) / t.invited) : 0;
  return (<div className="space-y-8">
    <div><h1 className="text-2xl font-black">Subscriptions</h1>
      <p className="text-sm font-semibold text-muted">Who is subscribed, what has been paid, and who is bringing in friends.</p></div>

    <section className="space-y-3"><H>Overview</H>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Active subscribers" value={t.active} hint={`of ${t.learners} learners`} /><Stat label="Renew by themselves" value={t.auto_renew} />
        <Stat label="Ending in 7 days" value={t.expiring_7d} /><Stat label="Expired" value={t.expired} />
        <Stat label="Received, all time" value={kobo(t.received_kobo)} /><Stat label="Received, 30 days" value={kobo(t.received_30d_kobo)} />
        <Stat label="Payments" value={t.payments_ok} hint={`${t.payments_failed} failed, ${t.payments_pending} pending`} /><Stat label="Failing renewals" value={t.failing} />
      </div>
      {Object.keys(t.by_plan ?? {}).length > 0 && <p className="text-sm font-semibold text-muted">By plan: {Object.entries(t.by_plan).map(([k, v]) => `${cap(k)} ${v}`).join(", ")}.</p>}
    </section>

    <section className="space-y-3"><H sub="How far the invite link is spreading.">Invites</H>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="People who invited" value={t.inviters} hint={`${t.learners ? Math.round((100 * t.inviters) / t.learners) : 0}% of learners`} /><Stat label="Friends invited" value={t.invited} />
        <Stat label="Friends who paid" value={t.invited_paid} /><Stat label="Invite to paid" value={`${pct}%`} />
      </div>
    </section>

    <section className="space-y-3"><H sub={`${d.subscribers.length} on record. Newest first.`}>Subscribers</H>
      {d.subscribers.length === 0 ? <p className="font-semibold text-muted">Nobody has subscribed yet.</p> :
        <div className="overflow-x-auto rounded-2xl border-2 border-line"><table className="w-full min-w-[680px] text-left text-sm">
          <thead className="bg-snow text-xs font-black uppercase tracking-wide text-muted"><tr><th className="px-3 py-2">Learner</th><th className="px-3 py-2">Plan</th><th className="px-3 py-2">Until</th><th className="px-3 py-2">Renews</th><th className="px-3 py-2">Paid so far</th><th className="px-3 py-2">Invited</th><th className="px-3 py-2">Pays next</th></tr></thead>
          <tbody className="divide-y divide-line">{d.subscribers.map((s, i) => (<tr key={i} className={s.active ? "" : "text-muted"}>
            <td className="px-3 py-2 font-black">{s.name}{!s.active && <span className="ml-2 text-xs font-black text-bad">expired</span>}{s.fails > 0 && <span className="ml-2 text-xs font-black text-bad">{s.fails} failed</span>}</td>
            <td className="px-3 py-2">{cap(s.plan)}</td><td className="px-3 py-2">{day(s.period_end)}</td>
            <td className="px-3 py-2">{s.auto ? `Auto${s.card ? `, ${s.card}` : ""}` : "Manual"}</td>
            <td className="px-3 py-2">{kobo(s.paid_kobo)} <span className="text-xs">({s.payments})</span></td>
            <td className="px-3 py-2">{s.invited} <span className="text-xs">({s.invited_paid} paid)</span></td><td className="px-3 py-2 font-black">{naira(s.next_pay)}</td></tr>))}</tbody></table></div>}
    </section>

    <section className="space-y-3"><H sub="Everyone who has brought in friends, most invites first. Tap a row for their friends and what they pay next.">Who is inviting</H>
      <ul className="space-y-2">{d.inviters.map((r, i) => (<li key={i} className="card !p-0 overflow-hidden"><details>
        <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-snow text-xs font-black text-muted">{i + 1}</span>
          <span className="min-w-0 flex-1"><b className="block truncate">{r.name}</b><span className="text-xs font-semibold text-muted">code {r.code}{r.subscribed ? " · subscribed" : ""}</span></span>
          <span className="grid grid-cols-3 gap-4 text-center text-xs font-black uppercase tracking-wide text-muted">
            <span><b className="block text-base text-ink">{r.invited}</b>invited</span><span><b className="block text-base text-ink">{r.paid}</b>paid</span><span><b className="block text-base text-ink">{naira(r.next_pay)}</b>pays next</span></span>
        </summary>
        <div className="space-y-2 border-t-2 border-line bg-snow px-4 py-3 text-sm">
          <p className="font-semibold">A month costs {naira(r.month_price)}. {r.waiting} discount{r.waiting === 1 ? "" : "s"} waiting. Next payment {naira(r.next_pay)}.{r.free_until && <> Free until <b>{day(r.free_until)}</b>.</>}</p>
          <ul className="grid gap-1 sm:grid-cols-2">{r.friends.map((f, k) => (<li key={k} className="flex justify-between rounded-xl bg-paper px-3 py-1.5"><span className="truncate font-semibold">{f.name}</span><span className={`text-xs font-black ${f.paid ? "text-ok" : "text-muted"}`}>{f.paid ? "Paid" : "Not paid yet"}</span></li>))}</ul>
        </div></details></li>))}
        {d.inviters.length === 0 && <li className="font-semibold text-muted">Nobody has invited anyone yet.</li>}</ul>
    </section>

    <section className="space-y-3"><H sub="The latest 60 subscription payments.">Payments</H>
      <ul className="divide-y divide-line rounded-2xl border-2 border-line text-sm">{d.payments.map((p, i) => (<li key={i} className="flex flex-wrap items-center justify-between gap-x-3 px-3 py-2">
        <span className="min-w-0"><b>{p.name}</b> <span className="text-muted">{cap(p.plan)}, {p.months} month{p.months === 1 ? "" : "s"}{p.auto ? ", auto" : ""}{p.ref_off ? `, ${naira(p.ref_off)} referral discount` : ""}</span></span>
        <span className="font-black">{kobo(p.amount_kobo)} <span className={`text-xs ${p.status === "completed" ? "text-ok" : p.status === "failed" ? "text-bad" : "text-muted"}`}>{p.status === "completed" ? "paid" : p.status}</span> <span className="text-xs font-semibold text-muted">{day(p.at)}</span></span></li>))}
        {d.payments.length === 0 && <li className="px-3 py-2 font-semibold text-muted">No payments yet.</li>}</ul>
    </section>
  </div>);
}
