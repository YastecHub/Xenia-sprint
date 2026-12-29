"use client";
import Link from "next/link";
import { useEffect } from "react";
import { sfx } from "@/lib/sfx";
import { SceneBackdrop, Lineup } from "@/components/FinishScene";

/** "Next level unlocked": a padlock springs open between three mascots pointing the way. No lesson picture: just the lesson's name. */
export function UnlockScene({ title, href, backHref, onBack, label }: { title: string; href: string; backHref: string; onBack?: () => void; image?: string | null; text?: string; label?: string }) {
  useEffect(() => { const t = setTimeout(() => sfx.fanfare(), 650); return () => clearTimeout(t); }, []);
  return (
    <SceneBackdrop kind="unlock" z={80}>
      <div className="relative flex-1 flex flex-col" role="dialog" aria-modal="true" aria-label={`Next level unlocked: ${title}`}>
        <div className="flex-1 flex flex-col items-center justify-center gap-5 px-5 text-center">
          <span className="fs-chip">Next level unlocked</span>
          <svg className="ul-lock" width="84" height="96" viewBox="0 0 150 170" aria-hidden>
            <g className="ul-shackle"><path d="M42 78 V52 a33 33 0 0 1 66 0 V78" fill="none" stroke="#B8860B" strokeWidth="15" strokeLinecap="round" /></g>
            <rect x="22" y="76" width="106" height="82" rx="20" fill="#F5C518" stroke="#B8860B" strokeWidth="6" />
            <rect x="30" y="82" width="90" height="26" rx="13" fill="#fff" opacity=".35" />
            <circle cx="75" cy="112" r="11" fill="#7A5A00" /><rect x="70" y="112" width="10" height="26" rx="5" fill="#7A5A00" />
          </svg>
          <Lineup kind="unlock" size={190} />
          <div className="space-y-1">
            {label && <p className="text-[11px] font-black uppercase tracking-[.16em] text-muted">{label}</p>}
            <h1 className="fs-title text-2xl leading-tight">{title}</h1>
            <p className="font-bold text-muted">You cleared the last one, so this lesson is open now.</p>
          </div>
        </div>
        <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))] w-full max-w-md mx-auto space-y-2">
          <Link href={href} className="btn btn-gold w-full !min-h-14" autoFocus>Start this lesson</Link>
          <Link href={backHref} onClick={onBack} className="btn w-full">Back to the map</Link>
        </div>
      </div>
    </SceneBackdrop>);
}
