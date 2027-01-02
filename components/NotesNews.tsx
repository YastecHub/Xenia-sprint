"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import { gate, useGate } from "@/lib/promptGate";

const KEY = "xs-notes-news-1";
/** Off until the notes of every module have their pictures. /learn?notes=1 still previews it. */
const LIVE = false;
const ENDS = Date.parse("2027-02-01T00:00:00+01:00");
const QUIET = ["/lesson", "/lobby", "/cbt", "/match", "/germ-patrol", "/plans", "/quiz"];
const PAGES = [2, 3, 1].map((n) => `/notes-news/${n}.webp`);
const PEEK = [["panda", "nn-top"], ["cat", "nn-left"], ["frog", "nn-right"]];

/** The paw that grips the edge a friend is peeping over. */
const Paw = ({ c, line }: { c: string; line: string }) => (
  <svg viewBox="0 0 86 62" aria-hidden><path d="M8 20C8 8 18 2 43 2s35 6 35 18v18c0 8-5 12-11 12-3 0-6-1-8-4-2 8-8 14-16 14s-14-6-16-14c-2 3-5 4-8 4-6 0-11-4-11-12z" fill={c} stroke={line} strokeWidth="2.5" /><path d="M27 24v20M59 24v20" stroke={line} strokeWidth="3" strokeLinecap="round" fill="none" /></svg>);
const PAWS: Record<string, [string, string]> = { panda: ["#26262b", "#000"], cat: ["#f59f3d", "#a85b0b"], frog: ["#86c832", "#4d8015"] };

/** News of the redrawn handwritten notes: opens once per device, and whenever /learn?notes=1 is opened. */
export function NotesNews() {
  const path = usePathname();
  const router = useRouter();
  const { tour, party } = useGate();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (open || tour || party || QUIET.some((p) => path?.startsWith(p))) return;
    const asked = new URLSearchParams(location.search).get("notes") === "1";
    try {
      // One announcement a visit: this waits if another screen has already opened.
      if (!asked && (!LIVE || localStorage.getItem(KEY) || sessionStorage.getItem("xs-popup") || Date.now() >= ENDS)) return;
    } catch { return; /* private window */ }
    let gone = false;
    // A short wait lets any announcement with more to say go first; then the pictures load before the screen shows.
    const t = setTimeout(() => {
      Promise.all(PAGES.map((src) => { const img = new Image(); img.src = src; return img.decode(); }))
        .then(() => { if (!gone && !gate.get().party && !gate.get().tour && (asked || !sessionStorage.getItem("xs-popup"))) setOpen(true); }).catch(() => { /* next visit */ });
    }, 1200);
    return () => { gone = true; clearTimeout(t); };
  }, [path, tour, party, open]);

  useEffect(() => {
    if (!open) return;
    gate.set("party", true);
    try { localStorage.setItem(KEY, "1"); sessionStorage.setItem("xs-popup", "1"); } catch { /* private window */ }
    const prev = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; gate.set("party", false); };
  }, [open]);

  if (!open || typeof document === "undefined") return null;
  const close = (to?: string) => {
    setOpen(false);
    if (to) router.push(to);
    else if (location.search.includes("notes=1")) history.replaceState(null, "", location.pathname);
  };
  return createPortal(
    <div className="ny" role="dialog" aria-modal="true" aria-label="Your notes just got better">
      <div className="ny-body nn-body">
        {/* eslint-disable @next/next/no-img-element */}
        <img className="ny-mark" src="/brand/wordmark.png" alt="xenia sprint" />
        <h2>Your notes just<br /><span>got better</span></h2>
        <p className="nn-sub">Handwritten notes you will want to read</p>
        <div className="nn-stage">
          {PAGES.map((src, i) => <img key={src} className={`nn-page nn-p${i}`} src={src} alt="" />)}
          {PEEK.map(([who, cls]) => (<div key={who} className={`nn-peek ${cls}`} aria-hidden>
            <img src={`/mascot/cast/face-${who}.webp`} alt="" /><Paw c={PAWS[who][0]} line={PAWS[who][1]} /><Paw c={PAWS[who][0]} line={PAWS[who][1]} /></div>))}
        </div>
        <div className="nn-chips"><span>A picture for every idea</span><span>The whole topic in one look</span></div>
        <button type="button" className="btn btn-gold ny-go" onClick={() => close("/library")}>Read my notes</button>
        <button type="button" className="sp-link" onClick={() => close()}>Maybe later</button>
      </div>
    </div>, document.body);
}
