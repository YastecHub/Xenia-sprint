"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Bee } from "@/components/Bee";

type Track = { id: string; title: string; open: boolean };

/** Picking another level asks first, because it also moves you to that level's leaderboard. Admins switch straight away. */
const WAIT = 10;
export function LevelChooser({ tracks, current, admin, left, choose }: { tracks: Track[]; current?: string; admin: boolean; left: number; choose: (f: FormData) => void }) {
  const [ask, setAsk] = useState<Track | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [secs, setSecs] = useState(WAIT);
  useEffect(() => { if (!ask) return; setSecs(WAIT); const t = setInterval(() => setSecs((n) => Math.max(0, n - 1)), 1000); return () => clearInterval(t); }, [ask]);
  const cur = tracks.find((t) => t.id === current);
  const go = (id: string) => { if (field.current) field.current.value = id; form.current?.requestSubmit(); setAsk(null); };
  return (
    <form ref={form} action={choose} className="space-y-3 pt-5">
      <input ref={field} type="hidden" name="track" />
      {tracks.map((t) => (
        <button key={t.id} type="button" onClick={() => { if (t.id === current) return; if (admin) go(t.id); else if (left > 0) setAsk(t); }} className="set-card w-full flex items-center gap-3 text-left" aria-current={current === t.id}>
          <span className="flex-1 min-w-0"><span className="block font-black">{t.title}</span>{!t.open && <span className="block text-sm font-bold opacity-60">{admin ? "Only you can see this" : "Early access"}</span>}</span>
          {current === t.id && <span className="rounded-full bg-gold-soft px-3 py-1 text-xs font-black text-gold-deep">Current</span>}
        </button>
      ))}
      <p className="px-1 text-sm font-bold opacity-60">Only want to study something from another level? <Link href="/subjects" className="font-black text-info">Add that subject</Link> and stay where you are.</p>
      {!admin && left < 99 && <p className="px-1 text-sm font-bold opacity-60">{left > 0 ? `You can change your level ${left === 1 ? "once more" : "twice"} this month.` : "You have used both level changes this month. They come back next month."}</p>}
      {ask && createPortal(<div className="confirm-back" role="alertdialog" aria-modal="true" aria-label="Change level">
        <div className="confirm-sheet">
          <div className="flex items-center gap-3"><span className="shrink-0"><Bee pose="think" size={84} /></span><h2 className="text-2xl leading-tight">Move to {ask.title}?</h2></div>
          <p className="font-black text-left">Zen says: read this first.</p>
          <ul className="list-disc pl-6 space-y-2 text-left font-semibold text-muted">
            <li>You join the {ask.title} students: their leaderboard and league. Your league starts at the bottom.</li>
            <li>Your XP on {cur?.title ?? "this level"} stays saved. Come back any time and it is still there.</li>
            <li>Lessons, streak, badges and coins stay with you.</li>
            <li>No monthly prizes in the month you change.</li>
            <li className="font-black text-ink">You can only change your level twice a month.{left < 99 ? ` This uses 1 of your ${left} left.` : ""}</li>
            <li>Want a subject from any other level? Add it any time and stay where you are.</li>
          </ul>
          <button type="button" disabled={secs > 0} onClick={() => go(ask.id)} className="btn btn-gold w-full !min-h-14 relative overflow-hidden disabled:opacity-100">
            <span aria-hidden className="absolute inset-y-0 left-0 bg-black/10" style={{ width: `${(secs / WAIT) * 100}%`, transition: "width 1s linear" }} />
            <span className="relative">{secs > 0 ? `Please read. You can continue in ${secs}s` : "Yes, change my level"}</span>
          </button>
          <button type="button" onClick={() => setAsk(null)} className="w-full min-h-11 font-black text-muted">Stay on my level</button>
        </div></div>, document.body)}
    </form>
  );
}
