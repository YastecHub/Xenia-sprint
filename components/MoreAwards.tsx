import { Icon, type IconName } from "@/components/Icons";
import { Gem, Gold } from "@/components/Currency";

/** Admin preview of the extra monthly awards. The cash adds up to N10,000 a month and must not go above it. */
const AWARDS: { name: string; how: string; cash: number; xp: number; coins: number; gems: number; icon: IconName }[] = [
  { name: "Top Referrer", how: "Most friends brought in this month, at least 3 who finished a lesson. Earns the Referral badge", cash: 1500, xp: 150, coins: 15, gems: 3, icon: "friends" },
  { name: "Sharpshooter", how: "Highest accuracy, at least 200 questions", cash: 1500, xp: 200, coins: 15, gems: 3, icon: "target" },
  { name: "Comeback", how: "Biggest jump from last month", cash: 1000, xp: 150, coins: 10, gems: 2, icon: "bolt" },
  { name: "Marathoner", how: "Most active study time", cash: 1000, xp: 150, coins: 10, gems: 2, icon: "fire" },
  { name: "Explorer", how: "Most lessons covered across all subjects", cash: 1000, xp: 150, coins: 10, gems: 2, icon: "book" },
  { name: "Speedster", how: "Fastest correct answers, at least 80% accuracy", cash: 1000, xp: 100, coins: 10, gems: 2, icon: "flag" },
  { name: "Anatomy Champion", how: "Best in Anatomy", cash: 1000, xp: 100, coins: 10, gems: 2, icon: "trophy" },
  { name: "Physiology Champion", how: "Best in Physiology", cash: 1000, xp: 100, coins: 10, gems: 2, icon: "trophy" },
  { name: "Biochemistry Champion", how: "Best in Biochemistry", cash: 1000, xp: 100, coins: 10, gems: 2, icon: "trophy" },
];

export function MoreAwards() {
  return (<section className="max-w-md mx-auto space-y-2" aria-label="More awards">
    <h2 className="text-xl">More awards</h2>
    <p className="text-sm font-bold text-muted">Preview. Only admins can see this.</p>
    {AWARDS.map((a) => (
      <div key={a.name} className="card flex items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-gold-soft text-gold-deep"><Icon name={a.icon} size={22} /></span>
        <span className="min-w-0 flex-1"><span className="block font-black">{a.name}</span><span className="block text-xs font-bold text-muted">{a.how}</span><span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-black"><span className="text-ok">+{a.xp} XP</span><span className="inline-flex items-center gap-0.5"><Gold size={14} />{a.coins}</span><span className="inline-flex items-center gap-0.5"><Gem size={14} />{a.gems}</span><span>3 free days</span></span></span>
        <span data-noplay className="shrink-0 font-black">₦{a.cash.toLocaleString("en-NG")}</span>
      </div>))}
    <p className="text-sm font-bold text-muted">One set of winners each month across all levels. <span data-noplay>Winners must be on a paid plan. </span>Bonus XP adds to your total, not to your ranking.</p>
  </section>);
}
