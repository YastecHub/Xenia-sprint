import { AwardIcon } from "@/components/AwardIcon";

/** The monthly awards beside the top 3. They pay XP, coins, gems and free days, never cash (see _award_extras). */
const AWARDS = [
  { key: "referrer", name: "Top Referrer", how: "Most friends in (3+ who finished a lesson) and the referral badge", xp: 150, coins: 15, gems: 3 },
  { key: "sharpshooter", name: "Sharpshooter", how: "Highest accuracy, 200+ questions", xp: 200, coins: 15, gems: 3 },
  { key: "marathoner", name: "Marathoner", how: "Most active study time", xp: 150, coins: 10, gems: 2 },
  { key: "explorer", name: "Explorer", how: "Most lessons covered, all subjects", xp: 150, coins: 10, gems: 2 },
  { key: "speedster", name: "Speedster", how: "Fastest correct answers, 100+ at 80% accuracy", xp: 100, coins: 10, gems: 2 },
  { key: "anatomy", name: "Anatomy Champion", how: "Most XP in Anatomy", xp: 100, coins: 10, gems: 2 },
  { key: "physiology", name: "Physiology Champion", how: "Most XP in Physiology", xp: 100, coins: 10, gems: 2 },
  { key: "biochemistry", name: "Biochemistry Champion", how: "Most XP in Biochemistry", xp: 100, coins: 10, gems: 2 },
];

const SCIENCE = [
  { key: "physics", name: "Physics Champion", how: "Most XP in Physics", xp: 100, coins: 10, gems: 2 },
  { key: "chemistry", name: "Chemistry Champion", how: "Most XP in Chemistry", xp: 100, coins: 10, gems: 2 },
  { key: "biology", name: "Biology Champion", how: "Most XP in Biology and Zoology", xp: 100, coins: 10, gems: 2 },
];

/** 100 level and JUPEB compete in the three sciences; medical students in the three basic medical sciences. */
export function MoreAwards({ sciences = false }: { sciences?: boolean }) {
  const list = sciences ? [...AWARDS.slice(0, 5), ...SCIENCE] : AWARDS;
  return (<section className="space-y-2" aria-label="Awards">
    <div className="flex items-baseline justify-between gap-2">
      <h2 className="text-base font-black">8 more awards</h2>
      <span className="text-xs font-black text-muted">2 extra weeks free each</span>
    </div>
    <ul className="overflow-hidden rounded-2xl border-2 border-line divide-y divide-line">{list.map((a) => (
      <li key={a.key} className="flex items-center gap-3 px-3 py-2">
        <AwardIcon award={a.key} size={30} />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-black leading-tight">{a.name}</span>
          <span className="block text-[11px] font-bold leading-tight text-muted">{a.how}</span>
        </span>
        <span className="shrink-0 text-right text-xs font-black leading-tight tabular-nums">+{a.xp} XP<span className="block text-muted">{a.gems} gems</span></span>
      </li>))}</ul>
    <p className="text-[11px] font-bold text-muted">One award per person. Each award also gives XP, coins, gems and 2 extra weeks free. <span data-noplay>Winners must be on a paid plan.</span></p>
  </section>);
}
