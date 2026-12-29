"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { createPortal } from "react-dom";
import { Bee } from "@/components/Bee";
import { Icon, type IconName } from "@/components/Icons";

// Keep in step with what the database counts: lessons, section_study, _library_xp, award_study (lesson sections only) and replay_award.
const ROWS: [IconName, string, string][] = [
  ["learn", "Finish a lesson", "Any lesson on your map"],
  ["book", "Study a section", "Stay on it for 5 minutes"],
  ["speaker", "Finish a new video or slides", "Textbooks do not count"],
  ["cards", "Go through 10 flashcards", "Inside a lesson section"],
  ["target", "Practise 5 questions or more", "Inside a lesson section"],
  ["check", "Review a finished lesson", "Get at least half right"],
];
const KEY = "xs-streak-guide-v1";

function Screen({ close }: { close: () => void }) {
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="How to keep your streak" className="fixed inset-0 z-[340] overflow-y-auto bg-paper text-ink">
      <div className="mx-auto max-w-md px-6 text-center" style={{ paddingTop: "calc(env(safe-area-inset-top, 0px) + 1.5rem)", paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 1.25rem)" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/wordmark.svg" alt="Xenia Sprint" className="mx-auto h-9 w-auto" />
        <div className="mt-5 flex items-end justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/mascot/cast/bear.webp" alt="" className="-mr-3 h-24 w-auto" />
          <Bee pose="celebrate" size={160} still />
          <span className="-ml-2 text-[#ff9600]" style={{ filter: "drop-shadow(0 10px 16px rgba(255,150,0,.45))" }}><Icon name="fire" size={110} /></span>
        </div>
        <h2 className="mt-4 text-3xl font-black leading-tight">Keep your streak</h2>
        <p className="mt-1 font-semibold text-muted">Do any one of these each day.</p>
        <ul className="mt-4 space-y-2 text-left">
          {ROWS.map(([icon, title, sub]) => (
            <li key={title} className="flex items-center gap-3 rounded-2xl border-2 border-b-4 border-line px-3 py-2">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl text-[#f08c00]" style={{ background: "color-mix(in srgb, #ff9600 16%, transparent)" }}><Icon name={icon} size={22} /></span>
              <span className="min-w-0"><span className="block font-black leading-tight">{title}</span><span className="block text-xs font-semibold text-muted">{sub}</span></span>
            </li>))}
        </ul>
        <button type="button" onClick={close} className="btn btn-gold mt-5 w-full !min-h-14 text-lg">Got it</button>
      </div>
    </div>, document.body);
}

/** Shown to everyone once per device, on the home map only, so it never interrupts a lesson or an exam. */
export function StreakGuideOnce() {
  const path = usePathname();
  const [show, setShow] = useState(false);
  useEffect(() => { if (path !== "/learn") return; try { if (!localStorage.getItem(KEY)) setShow(true); } catch { /* no storage: skip */ } }, [path]);
  if (!show || path !== "/learn") return null;
  return <Screen close={() => { try { localStorage.setItem(KEY, "1"); } catch { /* ignore */ } setShow(false); }} />;
}

export function StreakGuideButton() {
  const [show, setShow] = useState(false);
  return (<>
    <button type="button" onClick={() => setShow(true)} className="card flex w-full items-center gap-3 text-left">
      <span className="text-orange-500"><Icon name="fire" size={30} /></span>
      <span className="flex-1 min-w-0"><span className="block font-black">How to keep your streak</span><span className="block text-sm font-semibold text-muted">See what counts for the day</span></span>
    </button>
    {show && <Screen close={() => setShow(false)} />}
  </>);
}
