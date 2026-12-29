import { AwardIcon } from "@/components/AwardIcon";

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

const SCIENCE = [
  { key: "physics", name: "Physics Champion", cash: "₦1,000", how: "Most XP in Physics" },
  { key: "chemistry", name: "Chemistry Champion", cash: "₦1,000", how: "Most XP in Chemistry" },
  { key: "biology", name: "Biology Champion", cash: "₦1,000", how: "Most XP in Biology and Zoology" },
];

/** 100 level and JUPEB compete in the three sciences; medical students in the three basic medical sciences. */
export function MoreAwards({ sciences = false }: { sciences?: boolean }) {
  const list = sciences ? [...AWARDS.slice(0, 5), ...SCIENCE] : AWARDS;
  return (<section className="space-y-2" aria-label="Awards">
    <div className="flex items-baseline justify-between gap-2">
      <h2 className="text-base font-black">8 more awards</h2>
      <span className="text-xs font-black text-muted">Plus 3 free days each</span>
    </div>
    <ul className="overflow-hidden rounded-2xl border-2 border-line divide-y divide-line">{list.map((a) => (
      <li key={a.key} className="flex items-center gap-3 px-3 py-2">
        <AwardIcon award={a.key} size={30} />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-black leading-tight">{a.name}</span>
          <span className="block text-[11px] font-bold leading-tight text-muted">{a.how}</span>
        </span>
        <span data-noplay className="shrink-0 text-sm font-black tabular-nums">{a.cash}</span>
      </li>))}</ul>
    <p className="text-[11px] font-bold text-muted">One award per person. Each award also gives XP, coins, gems and 3 free days. <span data-noplay>Winners must be on a paid plan.</span></p>
  </section>);
}
