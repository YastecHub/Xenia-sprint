"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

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
          <span className="flex-1 min-w-0"><span className="block font-black">{t.title}</span>{!t.open && <span className="block text-sm font-bold opacity-60">Only you can see this</span>}</span>
          {current === t.id && <span className="rounded-full bg-gold-soft px-3 py-1 text-xs font-black text-gold-deep">Current</span>}
        </button>
      ))}
      <p className="px-1 text-sm font-bold opacity-60">Only want to study something from another level? <Link href="/subjects" className="font-black text-info">Add that subject</Link> and stay where you are.</p>
      {!admin && <p className="px-1 text-sm font-bold opacity-60">{left > 0 ? `You can change your level ${left === 1 ? "once more" : "twice"} this month.` : "You have used both level changes this month. They come back next month."}</p>}
      {ask && createPortal(<div className="confirm-back" role="alertdialog" aria-modal="true" aria-label="Change level">
        <div className="confirm-sheet">
          <h2 className="text-2xl">Move to {ask.title}?</h2>
          <p className="font-black">Read this before you continue:</p>
          <ul className="list-disc pl-5 space-y-1.5 font-semibold text-muted">
            <li>You will study {ask.title} and appear on the {ask.title} leaderboard and league. Your league starts again from the lowest tier.</li>
            <li>The XP you earned on {cur?.title ?? "your current level"} stays saved. If you come back later, it is still there.</li>
            <li>Your XP on {ask.title} counts from what you have earned there so far, which is zero if this is your first time.</li>
            <li>Your lessons, streak, badges, coins and diamonds stay with you.</li>
            <li>You cannot win this month's prizes after changing level.</li>
            <li>This uses 1 of your {left} level change{left === 1 ? "" : "s"} left this month. After two changes you must wait for next month.</li>
            <li>Only want a subject from another level? Add that subject instead and stay where you are.</li>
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
