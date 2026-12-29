"use client";
import { useEffect, useState } from "react";
import { createPortal, useFormStatus } from "react-dom";
import { Bee } from "@/components/Bee";
import { moduleCover } from "@/lib/moduleArt";

const SUBJECTS = [
  ["Biological", "BIO and ZOO", "BIO 101"],
  ["Chemical", "CHM and PCY", "CHM 101"],
  ["Physical", "PHY, MTH, COS, GST", "PHY 101"],
];

function Go() {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} className="btn btn-gold w-full !min-h-14 text-lg">{pending ? "Opening" : "Go to 100 level"}</button>;
}

/** Full screen invitation for an account that was given early access to 100 level and is not on it yet. "Not now" is remembered on this device. */
export function LevelInvite({ userId, open }: { userId: string; open: () => Promise<void> }) {
  const key = `xs-invite-100l-v2-${userId}`;
  const [show, setShow] = useState(false);
  useEffect(() => { try { setShow(!localStorage.getItem(key)); } catch { setShow(true); } }, [key]);
  if (!show) return null;
  const later = () => { try { localStorage.setItem(key, "1"); } catch { /* ignore */ } setShow(false); };
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Invitation to 100 level" className="fixed inset-0 z-[350] overflow-y-auto bg-paper text-ink">
      <div className="mx-auto flex min-h-full max-w-md flex-col items-center px-6 text-center" style={{ paddingTop: "calc(env(safe-area-inset-top, 0px) + 2rem)", paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 1rem)" }}>
        <p className="rounded-full border-2 border-line px-4 py-1 text-xs font-black uppercase tracking-widest text-muted">Invitation</p>
        <div className="mt-6"><Bee pose="welcome" size={170} label="Zen the Xenia bee" /></div>
        <h1 className="mt-5 text-3xl font-black leading-tight">You&rsquo;re invited to 100&nbsp;level</h1>
        <p className="mt-2 font-semibold text-muted">Take an early look at the first year courses: lessons, slides, quizzes and mock exams.</p>
        <ul className="mt-6 grid w-full grid-cols-3 gap-2.5">
          {SUBJECTS.map(([title, codes, code]) => (
            <li key={title} className="overflow-hidden rounded-2xl border-2 border-b-4 border-line">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={moduleCover(code, "")} alt="" className="h-20 w-full" />
              <span className="block px-1 pt-1.5 text-xs font-black">{title}</span>
              <span className="block px-1 pb-2 text-[10px] font-semibold leading-tight text-muted">{codes}</span>
            </li>))}
        </ul>
        <div className="mt-auto w-full space-y-1 pt-6">
          <form action={open} onSubmit={() => { try { localStorage.setItem(key, "1"); } catch { /* ignore */ } }}><Go /></form>
          <button type="button" onClick={later} className="w-full py-2 text-sm font-black text-muted">Not now</button>
        </div>
      </div>
    </div>, document.body);
}
