import { Icon, type IconName } from "@/components/Icons";
import { Gem, Gold } from "@/components/Currency";

/** The monthly awards beside the top 3. Cash: ₦1,000 each, ₦8,000 in all, so the month comes to ₦30,000. */
const AWARDS: { name: string; how: string; xp: number; coins: number; gems: number; icon: IconName }[] = [
  { name: "Top Referrer", how: "Most friends brought in (3 or more who finished a lesson). Referral badge", xp: 150, coins: 15, gems: 3, icon: "friends" },
  { name: "Sharpshooter", how: "Highest accuracy, 200 questions or more", xp: 200, coins: 15, gems: 3, icon: "target" },
  { name: "Marathoner", how: "Most active study time", xp: 150, coins: 10, gems: 2, icon: "fire" },
  { name: "Explorer", how: "Most lessons covered across all subjects", xp: 150, coins: 10, gems: 2, icon: "book" },
  { name: "Speedster", how: "Fastest correct answers, 100 or more questions at 80% accuracy", xp: 100, coins: 10, gems: 2, icon: "flag" },
  { name: "Anatomy Champion", how: "Most XP in Anatomy", xp: 100, coins: 10, gems: 2, icon: "trophy" },
  { name: "Physiology Champion", how: "Most XP in Physiology", xp: 100, coins: 10, gems: 2, icon: "trophy" },
  { name: "Biochemistry Champion", how: "Most XP in Biochemistry", xp: 100, coins: 10, gems: 2, icon: "trophy" },
];

export function MoreAwards() {
  return (<div className="space-y-5">
    <section className="space-y-2" aria-label="Awards">
      <h2 className="text-xl font-black">8 more awards</h2>
      <ul className="grid grid-cols-2 gap-2">{AWARDS.map((a) => (
        <li key={a.name} className="card grid content-start justify-items-center gap-1 !p-3 text-center">
          <span className="grid size-11 place-items-center rounded-full bg-gold-soft text-gold-deep"><Icon name={a.icon} size={22} /></span>
          <span className="text-sm font-black leading-tight">{a.name}</span>
          <span data-noplay className="text-xl font-black leading-none">₦1,000</span>
          <span className="text-[11px] font-bold leading-tight text-muted">{a.how}</span>
          <span className="flex items-center gap-2 text-xs font-black"><span className="text-ok">+{a.xp} XP</span><span className="inline-flex items-center gap-0.5"><Gold size={13} />{a.coins}</span><span className="inline-flex items-center gap-0.5"><Gem size={13} />{a.gems}</span></span>
          <span className="text-[11px] font-black">3 free days</span>
        </li>))}</ul>
    </section>
    <section className="space-y-1 rounded-3xl border-2 border-gold bg-gold-soft p-4 text-center" aria-label="Monthly spotlight">
      <span className="mx-auto grid size-12 place-items-center rounded-full bg-gold text-black"><Icon name="trophy" size={26} /></span>
      <h2 className="text-xl font-black">Monthly spotlight</h2>
      <p className="text-sm font-bold">Every winner is spotlighted for everyone to see: the top 3, Top Referrer, Sharpshooter, Marathoner, Explorer, Speedster and the Anatomy, Physiology and Biochemistry champions.</p>
    </section>
    <p className="text-sm font-bold text-muted">One set of winners each month across all levels, and one of these 8 awards per person. <span data-noplay>Winners must be on a paid plan. </span>Bonus XP adds to your total, not to your ranking.</p>
  </div>);
}
