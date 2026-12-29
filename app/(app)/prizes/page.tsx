import Link from "next/link";
import { Medal } from "@/components/LeagueBoard";
import { Gem, Gold } from "@/components/Currency";
import { ScoreBar, type IconName } from "@/components/Infographic";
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
  const ORDER = [PODIUM[1], PODIUM[0], PODIUM[2]];
  return (<div className="mx-auto max-w-xl space-y-5">
    <header><h1 className="text-2xl font-black leading-tight">Monthly prizes</h1>
      <p className="text-sm font-bold text-muted">Top 3 and 8 awards. Starts January 2027.</p></header>
    <ol className="divide-y divide-line rounded-2xl border-2 border-line" aria-label="Prizes">{ORDER.map((p) => (
      <li key={p.rank} className="flex items-center gap-3 px-3 py-2.5">
        <Medal rank={p.rank} />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-black leading-tight">{p.rank === 1 ? "1st place" : p.rank === 2 ? "2nd place" : "3rd place"}</span>
          <span className="block text-xs font-bold leading-tight text-muted">+{p.xp} XP · <span className="inline-flex items-center gap-0.5 align-middle"><Gold size={11} />{p.gold}</span> · <span className="inline-flex items-center gap-0.5 align-middle"><Gem size={11} />{p.gems}</span> · {p.rank === 1 ? p.extra : <><span data-noplay>{p.extra}</span><span data-playonly>A discounted month</span></>}</span>
        </span>
        <span data-noplay className="text-lg font-black tabular-nums">{p.cash}</span>
      </li>))}</ol>
    <MoreAwards />
    <section className="space-y-2"><h2 className="text-base font-black">To qualify</h2>
      <ul className="space-y-1.5 text-sm font-bold text-muted">{rules.map((r) => (
        <li key={r.text} {...(r.noplay ? { "data-noplay": true } : {})} className="flex gap-2"><span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-line" />{r.text}</li>))}</ul></section>
    <p data-noplay className="text-sm font-bold text-muted">Cash is paid to your bank after the month ends.</p>
    <details className="rounded-xl bg-snow px-3 py-2"><summary className="cursor-pointer text-sm font-black">How your score works</summary><div className="pt-2"><ScoreBar /></div></details>
    <details data-noplay className="rounded-xl bg-snow px-3 py-2"><summary className="cursor-pointer text-sm font-black">On a 3, 6 or 12 month plan?</summary>
      <p className="pt-1 text-sm font-semibold text-muted">30 free days are added after your plan ends. A ₦500 or ₦800 month replaces one month of your next plan.</p></details>
    <div className="flex gap-4 text-sm font-black text-info"><Link href="/help#ranking">How ranking works</Link><Link href="/winners">Last winners</Link><Link href="/compete" className="ml-auto">Back</Link></div>
  </div>);
}
