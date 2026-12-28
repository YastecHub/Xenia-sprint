import { AwardIcon } from "@/components/AwardIcon";
import { Gem, Gold } from "@/components/Currency";

/** The monthly awards beside the top 3. Award cash is ₦10,000 in all: study counts for more than referring. */
const AWARDS = [
  { key: "referrer", name: "Top Referrer", cash: "₦1,000", how: "Most friends in (3+ who finished a lesson) and the referral badge", xp: 150, coins: 15, gems: 3 },
  { key: "sharpshooter", name: "Sharpshooter", cash: "₦2,000", how: "Highest accuracy, 200+ questions", xp: 200, coins: 15, gems: 3 },
  { key: "marathoner", name: "Marathoner", cash: "₦1,500", how: "Most active study time", xp: 150, coins: 10, gems: 2 },
  { key: "explorer", name: "Explorer", cash: "₦1,500", how: "Most lessons covered, all subjects", xp: 150, coins: 10, gems: 2 },
  { key: "speedster", name: "Speedster", cash: "₦1,000", how: "Fastest correct answers, 100+ at 80% accuracy", xp: 100, coins: 10, gems: 2 },
  { key: "anatomy", name: "Anatomy Champion", cash: "₦1,000", how: "Most XP in Anatomy", xp: 100, coins: 10, gems: 2 },
  { key: "physiology", name: "Physiology Champion", cash: "₦1,000", how: "Most XP in Physiology", xp: 100, coins: 10, gems: 2 },
  { key: "biochemistry", name: "Biochemistry Champion", cash: "₦1,000", how: "Most XP in Biochemistry", xp: 100, coins: 10, gems: 2 },
];

export function MoreAwards() {
  return (<section className="space-y-2" aria-label="Awards">
    <div className="flex items-baseline justify-between gap-2">
      <h2 className="text-xl font-black">8 more awards</h2>
      <span className="text-xs font-black text-muted">Plus 3 free days each</span>
    </div>
    <ul className="overflow-hidden rounded-2xl border-2 border-line divide-y-2 divide-line">{AWARDS.map((a) => (
      <li key={a.key} className="flex items-center gap-3 px-3 py-2">
        <AwardIcon award={a.key} size={40} />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-black leading-tight">{a.name}</span>
          <span className="block text-[11px] font-bold leading-tight text-muted">{a.how}</span>
        </span>
        <span className="grid shrink-0 justify-items-end text-xs font-black leading-tight">
          <span data-noplay className="text-base font-black">{a.cash}</span>
          <span className="text-ok">+{a.xp} XP</span>
          <span className="flex items-center gap-1.5"><span className="inline-flex items-center gap-0.5"><Gold size={12} />{a.coins}</span><span className="inline-flex items-center gap-0.5"><Gem size={12} />{a.gems}</span></span>
        </span>
      </li>))}</ul>
    <p className="text-xs font-bold text-muted">Winners are spotlighted for everyone to see. One award per person, one set of winners across all levels. <span data-noplay>Winners must be on a paid plan. </span>Bonus XP adds to your total, not your ranking.</p>
  </section>);
}
