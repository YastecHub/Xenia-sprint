"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import { AREAS, areaOf, isHundred } from "@/lib/areas";

export type SwMod = { id: string; code: string; title: string; n: number; d: number; cover: string; sem: number };
export type SwCourse = { slug: string; title: string; mods: SwMod[]; own?: boolean };

/** The module you are on, as a picture button in the top bar. Tap it for a grid of your modules with progress. */
export function CourseSwitch({ code, cover, courses: everything, activeMod, pct }: { code: string; cover: string; courses: SwCourse[]; activeMod: string; pct: number }) {
  const router = useRouter(); const drag = useRef(-1);
  const [open, setOpen] = useState(false);
  /* Subjects added from another level sit in their own tab, so they never mix with the learner's own level. */
  const own = everything.filter((c) => c.own !== false), extra = everything.filter((c) => c.own === false);
  const [view, setView] = useState<"mine" | "other">(() => extra.some((c) => c.mods.some((m) => m.id === activeMod)) ? "other" : "mine");
  const courses = view === "other" && extra.length ? extra : own.length ? own : everything;
  const [sel, setSel] = useState<string>(() => courses.find((c) => c.mods.some((m) => m.id === activeMod))?.slug ?? courses[0]?.slug ?? "");
  const pick = (id: string, slug: string) => { document.cookie = `xs_mod=${id}; path=/; max-age=31536000; samesite=lax`; document.cookie = `xs_learn=${slug}.1; path=/; max-age=31536000; samesite=lax`; setOpen(false); setTimeout(() => router.refresh(), 150); };
  const hundred = isHundred(courses);
  const [sem, setSem] = useState(() => courses.flatMap((c) => c.mods).find((m) => m.id === activeMod)?.sem ?? 1);
  const every = courses.flatMap((c) => c.mods.map((m) => ({ ...m, slug: c.slug })));
  /* 100 level: the tabs are the semesters and the grids are the three kinds of course. Other levels: the tabs are the subjects. */
  const grids = hundred
    ? AREAS.map((a) => ({ key: a, head: `${a} courses`, mods: every.filter((m) => m.sem === sem && areaOf(m.code) === a).sort((x, y) => x.code.localeCompare(y.code)) })).filter((g) => g.mods.length)
    : courses.filter((c) => c.slug === sel).map((c) => ({ key: c.slug, head: "", mods: c.mods.map((m) => ({ ...m, slug: c.slug })) }));
  const all = courses.flatMap((c) => c.mods), tn = all.reduce((s, m) => s + m.n, 0), td = all.reduce((s, m) => s + m.d, 0);
  const pc = (d: number, n: number) => (n ? Math.round((d / n) * 100) : 0);
  const swap = (v: "mine" | "other") => { const list = v === "other" ? extra : own; setView(v); setSel(list[0]?.slug ?? ""); setSem(list.flatMap((c) => c.mods)[0]?.sem ?? 1); };
  return (<>
    <button type="button" className="course-btn" aria-haspopup="dialog" aria-expanded={open} aria-label={`Studying ${code}. Change module`} onClick={() => setOpen(true)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <span className="cb-tile"><img src={cover} alt="" draggable={false} /></span>
      <span className="cb-pct">{pct}%</span>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M6 9l6 6 6-6" /></svg>
    </button>
    {open && createPortal(<div className="hearts-sheet" role="dialog" aria-modal="true" aria-label="Choose what to study" onClick={() => setOpen(false)}>
      <div onClick={(e) => e.stopPropagation()} className="space-y-4 text-left max-h-[78vh] overflow-y-auto"
        onTouchStart={(e) => { drag.current = e.currentTarget.scrollTop <= 0 ? e.touches[0].clientY : -1; }}
        onTouchEnd={(e) => { if (drag.current >= 0 && e.changedTouches[0].clientY - drag.current > 80) setOpen(false); drag.current = -1; }}>
        <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="mx-auto grid h-6 w-20 place-items-center text-muted"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m6 9 6 6 6-6" /></svg></button>
        <div className="flex items-center justify-between gap-3"><h2 className="text-xl font-black">{view === "other" && extra.length ? "Other levels" : "Your modules"}</h2>
          <span className="flex items-center gap-2"><span className="text-sm font-black text-muted tabular-nums">{td} of {tn} lessons · {pc(td, tn)}%</span>
            <Link href="/subjects" aria-label="Add a subject" onClick={() => setOpen(false)} className="grid size-9 shrink-0 place-items-center rounded-full bg-gold text-black"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" aria-hidden><path d="M12 5v14M5 12h14" /></svg></Link></span></div>
        {extra.length > 0 && <div className="seg" role="tablist" aria-label="Level"><button type="button" role="tab" aria-selected={view === "mine"} className={view === "mine" ? "on" : ""} onClick={() => swap("mine")}>My level</button><button type="button" role="tab" aria-selected={view === "other"} className={view === "other" ? "on" : ""} onClick={() => swap("other")}>Other levels</button></div>}
        {view === "other" && extra.length > 0 && <p className="text-xs font-bold text-muted">Subjects you added from another level. They earn no XP and stay off that level&apos;s leaderboard.</p>}
        {hundred ? <div className="seg" role="tablist" aria-label="Semester">{[1, 2].map((n) => <button key={n} type="button" role="tab" aria-selected={sem === n} className={sem === n ? "on" : ""} onClick={() => setSem(n)}>{n === 1 ? "First" : "Second"} semester</button>)}</div> : <div className="flex gap-2 overflow-x-auto -mx-1 px-1 pb-1" role="tablist" aria-label="Your subjects">
          {courses.map((c) => { const on = c.slug === sel; const n = c.mods.reduce((s, m) => s + m.n, 0), d = c.mods.reduce((s, m) => s + m.d, 0); return (
            <button key={c.slug} type="button" role="tab" aria-selected={on} onClick={() => setSel(c.slug)} className={`shrink-0 rounded-2xl border-2 border-b-4 px-4 py-2 text-left ${on ? "border-gold bg-gold-soft text-gold-deep" : "border-line bg-paper text-ink"}`}>
              <span className="block font-black leading-tight whitespace-nowrap">{c.title}</span><span className="block text-[11px] font-bold opacity-70 tabular-nums">{pc(d, n)}% · {c.mods.length} {c.mods.length === 1 ? "module" : "modules"}</span></button>); })}
        </div>}
        {/* 100 level: the three kinds of course sit under the semester, so the ones further down are not missed. */}
        {hundred && <div className="grid grid-cols-3 gap-2" aria-label="Jump to a kind of course">{grids.map((g) => <button key={g.key} type="button" onClick={() => document.getElementById(`sw-${g.key}`)?.scrollIntoView({ behavior: "smooth", block: "start" })} className="rounded-2xl border-2 border-b-4 border-line bg-paper px-1 min-h-11 text-sm font-black text-ink active:border-gold">{g.key}</button>)}</div>}
        {grids.map((g) => (<div key={g.key} id={`sw-${g.key}`} className="space-y-2 scroll-mt-3">
          {g.head && <h3 className="font-black">{g.head}</h3>}
          <div className="grid grid-cols-2 gap-3">
            {g.mods.map((m) => { const p = pc(m.d, m.n); return (
              <Link key={m.id} prefetch={false} href={`/learn?c=${m.slug}&m=${m.id}`} onClick={() => pick(m.id, m.slug)} aria-current={m.id === activeMod ? "true" : undefined}
                className={`relative overflow-hidden rounded-2xl border-2 border-b-4 bg-paper ${m.id === activeMod ? "border-gold" : "border-line"}`}>
                <div className="aspect-[4/3] bg-snow overflow-hidden">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={m.cover} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" draggable={false} /></div>
                <div className="p-2.5 space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2"><span className="font-black">{m.code}</span><span className="text-xs font-black text-muted tabular-nums">{p}%</span></div>
                  <div className="text-xs font-bold text-muted line-clamp-2 leading-snug min-h-[2.1em]">{m.title}</div>
                  <div className="h-2 rounded-full bg-line overflow-hidden"><div className="h-full rounded-full bg-ok" style={{ width: `${p}%` }} /></div>
                  <div className="text-[11px] font-bold text-muted tabular-nums">{m.d} of {m.n} lessons</div>
                </div>
              </Link>); })}
          </div>
        </div>))}
      </div>
    </div>, document.body)}
  </>);
}
