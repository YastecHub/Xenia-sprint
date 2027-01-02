/* eslint-disable @next/next/no-img-element */
import { iconFor, subjectIcon } from "@/lib/noteIcons";
import type { Recap } from "@/lib/recap";

/** "What it covers" on a test, mock or clinical level: each lesson as a card, each part with a picture of what it is about. */
export function RecapCards({ items, module = "" }: { items: Recap[]; module?: string }) {
  return (<section className="space-y-3" aria-label="What it covers">
    <h2 className="text-lg font-black">What it covers</h2>
    {items.map((l) => <article key={l.n} className="rounded-3xl border-2 border-b-4 border-line bg-paper p-3.5">
      <h3 className="flex items-center gap-2.5 font-black leading-tight"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-gold text-sm" style={{ color: "#1a1a1d" }}>{l.n}</span>{l.title}</h3>
      {l.parts.length > 0 && <ul className="mt-3 space-y-3">{l.parts.map((p) => <li key={p.title} className="flex gap-3">
        <img src={`/note-icons/${iconFor(p.title, p.line) ?? iconFor(l.title) ?? subjectIcon(module)}.webp`} alt="" width={44} height={44} loading="lazy" className="size-11 shrink-0" />
        <div className="min-w-0"><div className="text-[15px] font-black leading-snug">{p.title}</div>{p.line && <p className="text-sm font-semibold leading-snug text-muted">{p.line}</p>}</div>
      </li>)}</ul>}
    </article>)}
  </section>);
}
