"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { gate, useGate } from "@/lib/promptGate";
import { BITS } from "@/components/NewYear";

const KEY = "xs-500-learners";
const ART = "/m500/crowd.webp";
const ENDS = Date.parse("2027-02-01T00:00:00+01:00");
const QUIET = ["/lesson", "/lobby", "/cbt", "/match", "/germ-patrol", "/plans", "/quiz"];

/** 500 learners: opens once per device. /learn?m500=1 shows it again. */
export function FiveHundred() {
  const path = usePathname();
  const { tour, party } = useGate();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (open || tour || party || QUIET.some((p) => path?.startsWith(p))) return;
    const preview = new URLSearchParams(location.search).get("m500") === "1";
    try {
      // The New Year screen goes first; this one waits for the next visit.
      if (!preview && (localStorage.getItem(KEY) || !localStorage.getItem("xs-newyear-2027-c") || !localStorage.getItem("xs-sprint-2027-01") || sessionStorage.getItem("xs-popup") || Date.now() >= ENDS)) return;
    } catch { return; /* private window */ }
    const img = new Image();
    img.src = ART;
    let gone = false;
    img.decode().then(() => { if (!gone && !gate.get().party && !gate.get().tour) setOpen(true); }).catch(() => { /* next visit */ });
    return () => { gone = true; };
  }, [path, tour, party, open]);

  useEffect(() => {
    if (!open) return;
    gate.set("party", true);
    try { localStorage.setItem(KEY, "1"); } catch { /* private window */ }
    const prev = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; gate.set("party", false); };
  }, [open]);

  if (!open || typeof document === "undefined") return null;
  const close = () => { setOpen(false); if (location.search.includes("m500")) history.replaceState(null, "", location.pathname); };
  return createPortal(
    <div className="ny" role="dialog" aria-modal="true" aria-label="500 learners">
      <div className="ny-rain" aria-hidden>{BITS.map((b, i) => (
        <i key={i} style={{ left: `${b.left}%`, width: b.bar ? b.size * 0.6 : b.size, height: b.bar ? b.size * 1.8 : b.size, background: b.colour, animationDelay: `${b.delay}s`, animationDuration: `${b.time}s` }} />))}</div>
      <div className="ny-body">
        {/* eslint-disable @next/next/no-img-element */}
        <img className="ny-mark" src="/brand/wordmark.png" alt="xenia sprint" />
        <strong className="m5-num">500</strong>
        <h2>learners strong!</h2>
        <img className="m5-art" src={ART} alt="Zen holding a trophy, carried by cheering students" />
        <p>You built this with us. Thank you.</p>
        <button type="button" className="btn btn-gold ny-go" onClick={close}>Keep learning</button>
      </div>
    </div>, document.body);
}
