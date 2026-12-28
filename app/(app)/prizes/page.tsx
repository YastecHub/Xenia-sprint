import Link from "next/link";
import { Medal } from "@/components/LeagueBoard";
import { Gem, Gold } from "@/components/Currency";
import { Steps, ScoreBar, Glyph, type IconName } from "@/components/Infographic";
import { MoreAwards } from "@/components/MoreAwards";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Monthly prizes and awards" };
// Shown in podium order: second, first, third.
const PODIUM = [
  { rank: 2, xp: 350, cash: "₦7,000", extra: "A month for ₦500", gold: 20, gems: 7, tint: "#9aa6b5" },
  { rank: 1, xp: 500, cash: "₦10,000", extra: "30 days free", gold: 35, gems: 15, tint: "#f5b800" },
  { rank: 3, xp: 250, cash: "₦5,000", extra: "A month for ₦800", gold: 15, gems: 3, tint: "#d07c34" },
];

export default async function Page() {
  await requireUser();
  const rules: { icon: IconName; text: string; noplay?: boolean }[] = [
    { icon: "bolt", text: "Study every day of the month, no broken streak" },
    { icon: "calendar", text: "Account at least 2 weeks old" },
    { icon: "plan", text: "On a paid plan when the month ends", noplay: true },
    { icon: "eye", text: "Hidden for 3 days at most in total" },
    { icon: "trophy", text: "Stay in one level all month" },
  ];
  return (<div className="mx-auto max-w-xl space-y-4">
    <header className="flex items-center gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/email/point.png" alt="" className="h-16 w-auto shrink-0 object-contain" />
      <div><h1 className="text-2xl font-black leading-tight">Monthly prizes and awards</h1>
        <p className="text-sm font-bold text-muted">Top 3 and 8 awards. Starts January 2027.</p></div>
    </header>
    <ol className="grid grid-cols-3 items-end gap-2" aria-label="Prizes">{PODIUM.map((p) => (
      <li key={p.rank} className="grid justify-items-center gap-0.5 rounded-2xl px-1 pb-2 text-center" style={{ paddingTop: p.rank === 1 ? 16 : 8, background: `color-mix(in srgb, ${p.tint} 18%, transparent)`, borderBottom: `5px solid ${p.tint}` }}>
        <Medal rank={p.rank} />
        <span data-noplay className="text-xl font-black leading-none">{p.cash}</span>
        <span className="text-xs font-black text-ok">+{p.xp} XP</span>
        <span className="flex gap-2 text-xs font-black"><span className="inline-flex items-center gap-0.5"><Gold size={13} />{p.gold}</span><span className="inline-flex items-center gap-0.5"><Gem size={13} />{p.gems}</span></span>
        <span className="text-[11px] font-black leading-tight">{p.rank === 1 ? p.extra : <><span data-noplay>{p.extra}</span><span data-playonly>A discounted month</span></>}</span>
      </li>))}</ol>
    <MoreAwards />
    <section className="space-y-2"><h2 className="text-lg font-black">To qualify</h2>
      <ul className="space-y-1.5 rounded-2xl border-2 border-line px-3 py-2.5">{rules.map((r) => (
        <li key={r.text} {...(r.noplay ? { "data-noplay": true } : {})}><span className="flex items-center gap-2.5 text-sm font-bold leading-tight"><span className="grid size-6 shrink-0 place-items-center rounded-lg bg-gold-soft text-gold-deep"><Glyph name={r.icon} size={14} /></span>{r.text}</span></li>))}</ul></section>
    <section data-noplay className="space-y-2"><h2 className="text-lg font-black">How you get paid</h2>
      <Steps items={[{ icon: "bolt", text: "Earn XP all month" }, { icon: "trophy", text: "Win a place or an award" }, { icon: "bank", text: "Cash to your bank" }]} /></section>
    <details className="rounded-2xl border-2 border-line px-3 py-2"><summary className="cursor-pointer text-sm font-black">How your score works</summary><div className="pt-2"><ScoreBar /></div></details>
    <details data-noplay className="rounded-2xl border-2 border-line px-3 py-2"><summary className="cursor-pointer text-sm font-black">On a 3, 6 or 12 month plan?</summary>
      <p className="pt-1 text-sm font-semibold text-muted">30 free days are added after your plan ends. A ₦500 or ₦800 month replaces one month of your next plan.</p></details>
    <div className="grid grid-cols-2 gap-2"><Link href="/help#ranking" className="btn w-full !text-xs">HOW RANKING WORKS</Link><Link href="/winners" className="btn w-full !text-xs">LAST WINNERS</Link></div>
    <Link href="/compete" className="btn btn-theme w-full">BACK TO THE LEADERBOARD</Link>
  </div>);
}
