import Link from "next/link";
import { requireUser } from "@/lib/session";
import { Stat } from "@/components/ui";

export const metadata = { title: "Admin overview" };
type Sum = { sub_paid?: number; sub_kobo?: number; sub_30d_kobo?: number; new_7d?: number };
const naira = (kobo: number) => `₦${Math.round(kobo / 100).toLocaleString("en-US")}`;
const Block = ({ title, href, link, children }: { title: string; href?: string; link?: string; children: React.ReactNode }) => (
  <section className="space-y-2">
    <div className="flex items-baseline justify-between gap-3"><h2 className="text-sm font-black uppercase tracking-widest text-muted">{title}</h2>{href && <Link href={href} className="text-sm font-black text-info">{link ?? "Open"}</Link>}</div>
    {children}
  </section>
);
export default async function Admin() {
  const { sb } = await requireUser();
  const [{ data }, { data: m }, { data: rf }, { count: openPeople }] = await Promise.all([
    sb.rpc("admin_stats"), sb.rpc("admin_money_summary"), sb.rpc("admin_referrals"),
    sb.from("user_reports").select("id", { count: "exact", head: true }).eq("resolved", false),
  ]);
  const s = (data ?? {}) as Record<string, number | Record<string, number>>;
  const money = (m ?? {}) as Sum;
  const t = ((rf ?? {}) as { totals?: { referrals: number; paid: number; waiting: number; referrers: number } }).totals;
  const n = (k: string) => (s[k] as number | undefined) ?? 0;
  const todays = Object.entries((s.streak_distribution ?? {}) as Record<string, number>);
  const needs = n("in_review") + n("open_reports") + (openPeople ?? 0);
  return (<div className="space-y-6">
    <h1 className="text-2xl font-black">Overview</h1>

    {needs > 0 && <Link href={n("in_review") ? "/admin/review" : "/admin/reports"} className="flex items-center justify-between gap-3 rounded-2xl border-2 border-gold bg-gold-soft px-4 py-3 font-black">
      <span>{needs} thing{needs === 1 ? "" : "s"} need your attention: {n("in_review")} in review, {n("open_reports")} reports, {openPeople ?? 0} people reports</span><span aria-hidden>›</span></Link>}

    <Block title="Learners" href="/admin/people" link="See learners">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Total learners" value={n("students")} /><Stat label="New this week" value={money.new_7d ?? 0} />
        <Stat label="Active (7 days)" value={n("active_7d")} /><Stat label="Lessons done (7 days)" value={n("lessons_completed_7d")} />
      </div>
    </Block>

    <Block title="Money and referrals" href="/admin/subscriptions" link="Full subscription report">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Subscriptions paid" value={money.sub_paid ?? 0} /><Stat label="Received, all time" value={naira(money.sub_kobo ?? 0)} />
        <Stat label="Received, 30 days" value={naira(money.sub_30d_kobo ?? 0)} /><Stat label="Quiz accuracy" value={s.quiz_accuracy_pct != null ? `${s.quiz_accuracy_pct}%` : "–"} />
        <Stat label="People who invited" value={t?.referrers ?? 0} /><Stat label="Friends joined" value={t?.referrals ?? 0} />
        <Stat label="Friends who paid" value={t?.paid ?? 0} /><Stat label="Discounts waiting" value={t?.waiting ?? 0} />
      </div>
    </Block>

    <div className="grid gap-4 md:grid-cols-2">
      <Block title="Enrolments by course"><div className="card"><ul className="divide-y divide-line text-sm">
        {Object.entries((s.enrolments ?? {}) as Record<string, number>).map(([k, v]) => <li key={k} className="flex justify-between py-1.5"><span>{k}</span><b>{v}</b></li>)}</ul></div></Block>
      <Block title="Today's learners by lessons done"><div className="card"><ul className="divide-y divide-line text-sm">
        {todays.map(([k, v]) => <li key={k} className="flex justify-between py-1.5"><span>{k === "5" ? "5 or more" : k} lesson{k === "1" ? "" : "s"}</span><b>{v}</b></li>)}
        {!todays.length && <li className="py-1.5 text-muted">No activity yet today.</li>}</ul></div></Block>
    </div>

    <Block title="Go to">
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4 text-sm font-black">
        {[["/admin/content", "Modules and lessons"], ["/admin/review", "Review queue"], ["/admin/people", "Learners"], ["/admin/schools", "Schools and levels"], ["/admin/subscriptions", "Subscriptions"], ["/admin/wallet", "Wallet"], ["/admin/purchases", "Purchases"], ["/admin/reports", "Reports"], ["/admin/settings", "Settings"]].map(([h, l]) =>
          <Link key={h} href={h} className="rounded-2xl border-2 border-b-4 border-line px-3 py-3 text-center">{l}</Link>)}
      </div>
    </Block>
    <p className="text-xs text-muted">Aggregates only: no emails or private identifiers are shown on this page.</p>
  </div>);
}
