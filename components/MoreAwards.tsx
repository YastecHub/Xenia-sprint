import { Icon, type IconName } from "@/components/Icons";

/** Admin preview of the extra monthly awards. Students do not see it until the amounts are agreed. */
const AWARDS: { name: string; how: string; cash: number; extra: string; icon: IconName }[] = [
  { name: "Sharpshooter", how: "Highest accuracy, at least 200 questions", cash: 3000, extra: "15 coins, 3 diamonds", icon: "target" },
  { name: "Comeback", how: "Biggest jump from last month", cash: 2000, extra: "15 coins", icon: "bolt" },
  { name: "Marathoner", how: "Most active study time", cash: 2000, extra: "15 coins", icon: "fire" },
  { name: "Explorer", how: "Most lessons covered across all subjects", cash: 2000, extra: "15 coins", icon: "book" },
  { name: "Speedster", how: "Fastest correct answers, at least 80% accuracy", cash: 1000, extra: "10 coins", icon: "flag" },
  { name: "Anatomy Champion", how: "Best in Anatomy", cash: 1000, extra: "10 coins", icon: "trophy" },
  { name: "Physiology Champion", how: "Best in Physiology", cash: 1000, extra: "10 coins", icon: "trophy" },
  { name: "Biochemistry Champion", how: "Best in Biochemistry", cash: 1000, extra: "10 coins", icon: "trophy" },
];

export function MoreAwards() {
  return (<section className="max-w-md mx-auto space-y-2" aria-label="More awards">
    <h2 className="text-xl">More awards</h2>
    <p className="text-sm font-bold text-muted">Preview. Only admins can see this.</p>
    {AWARDS.map((a) => (
      <div key={a.name} className="card flex items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-gold-soft text-gold-deep"><Icon name={a.icon} size={22} /></span>
        <span className="min-w-0 flex-1"><span className="block font-black">{a.name}</span><span className="block text-xs font-bold text-muted">{a.how}</span><span className="block text-xs font-bold text-muted">Also {a.extra}</span></span>
        <span className="shrink-0 font-black">N{a.cash.toLocaleString("en-NG")}</span>
      </div>))}
    <p className="text-sm font-bold text-muted">Each level has its own winners. One cash award per person each month.</p>
  </section>);
}
