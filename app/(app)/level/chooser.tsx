"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { createPortal } from "react-dom";

type Track = { id: string; title: string; open: boolean };

/** Picking another level asks first, because it also moves you to that level's leaderboard. Admins switch straight away. */
export function LevelChooser({ tracks, current, admin, choose }: { tracks: Track[]; current?: string; admin: boolean; choose: (f: FormData) => void }) {
  const [ask, setAsk] = useState<Track | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const go = (id: string) => { if (field.current) field.current.value = id; form.current?.requestSubmit(); setAsk(null); };
  return (
    <form ref={form} action={choose} className="space-y-3 pt-5">
      <input ref={field} type="hidden" name="track" />
      {tracks.map((t) => (
        <button key={t.id} type="button" onClick={() => { if (t.id === current) return; if (admin) go(t.id); else setAsk(t); }} className="set-card w-full flex items-center gap-3 text-left" aria-current={current === t.id}>
          <span className="flex-1 min-w-0"><span className="block font-black">{t.title}</span>{!t.open && <span className="block text-sm font-bold opacity-60">Only you can see this</span>}</span>
          {current === t.id && <span className="rounded-full bg-gold-soft px-3 py-1 text-xs font-black text-gold-deep">Current</span>}
        </button>
      ))}
      <p className="px-1 text-sm font-bold opacity-60">Only want to study something from another level? <Link href="/subjects" className="font-black text-info">Add that subject</Link> and stay where you are.</p>
      {ask && createPortal(<div className="confirm-back" role="alertdialog" aria-modal="true" aria-label="Change level">
        <div className="confirm-sheet">
          <h2 className="text-2xl">Move to {ask.title}?</h2>
          <p className="font-semibold text-muted">You will join the {ask.title} leaderboard and start it from zero, with your league back at the beginning. XP from your current level does not come with you. Your lessons, streak and badges are kept. You can change only once every 90 days, and you cannot win this month's prizes after changing. Only move when you have passed your level.</p>
          <p className="font-semibold text-muted">To study another level without moving, add its subject instead.</p>
          <button type="button" onClick={() => go(ask.id)} className="btn btn-gold w-full !min-h-14">Yes, change my level</button>
          <button type="button" onClick={() => setAsk(null)} className="w-full min-h-11 font-black text-muted">Stay on my level</button>
        </div></div>, document.body)}
    </form>
  );
}
