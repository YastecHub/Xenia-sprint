"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { gate, useGate } from "@/lib/promptGate";
import { sfxOn } from "@/lib/sfx";

const KEY = "xs-newyear-2027-c"; // a new key shows the screen to everyone once more
const FRIENDS = ["bunny", "panda", "bear", "girl"].map((n) => `/mascot/cast/${n}.webp`);
const PICTURES = ["/brand/wordmark.png", "/newyear/zen.webp", ...FRIENDS];
const ENDS = Date.parse("2027-02-01T00:00:00+01:00");
const QUIET = ["/lesson", "/lobby", "/cbt", "/match", "/germ-patrol", "/plans", "/quiz"]; // never on top of a quiz or the payment page
const COLOURS = ["#FFC800", "#1c1c1e", "#4DB8FF", "#FF7A59", "#FFC800"];
// Fixed spread, so the server and the phone draw the same pieces.
export const BITS = Array.from({ length: 46 }, (_, i) => ({ left: (i * 37) % 100, size: 7 + ((i * 13) % 9), bar: i % 3 === 0, colour: COLOURS[i % COLOURS.length], delay: -((i * 29) % 70) / 10, time: 4.5 + ((i * 17) % 40) / 10 }));

/** The New Year screen: opens once per device during January 2027. /learn?newyear=1 shows it again. */
export function NewYear() {
  const path = usePathname();
  const { tour } = useGate();
  // "cover" waits for a tap, because the phone will not play the sound without one.
  const [stage, setStage] = useState<"shut" | "cover" | "open">("shut");
  const sound = useRef<HTMLAudioElement | null>(null);
  const open = stage !== "shut";

  useEffect(() => {
    if (open || tour || QUIET.some((p) => path?.startsWith(p))) return;
    let seen = false;
    try { seen = localStorage.getItem(KEY) === "1"; } catch { /* private window */ }
    const preview = new URLSearchParams(location.search).get("newyear") === "1";
    if (!preview && (seen || Date.now() >= ENDS)) return;
    let gone = false;
    // Every picture and the sound are fetched first, so the screen arrives whole, with its sound.
    const pictures = Promise.all(PICTURES.map((src) => { const i = new Image(); i.src = src; return i.decode().catch(() => { /* shown when it comes */ }); }));
    const audio = !sfxOn() ? Promise.resolve(null) : fetch("/newyear/jingle.mp3").then((r) => (r.ok && !r.redirected ? r.blob() : null)).then((b) => { if (!b) return null; const a = new Audio(URL.createObjectURL(b)); a.volume = 0.7; return a; }).catch(() => null);
    const slow = new Promise<null>((done) => setTimeout(() => done(null), 8000));
    void Promise.race([Promise.all([pictures, audio]), slow]).then(async (ready) => {
      if (gone) return;
      const a = ready?.[1] ?? null;
      sound.current = a;
      if (!a) return setStage("open");
      try { await a.play(); if (gone) a.pause(); else setStage("open"); } catch { if (!gone) setStage("cover"); }
    });
    return () => { gone = true; };
  }, [path, tour, open]);

  useEffect(() => {
    if (!open) return;
    gate.set("party", true);
    const prev = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; gate.set("party", false); };
  }, [open]);

  useEffect(() => { if (stage === "open") try { localStorage.setItem(KEY, "1"); } catch { /* private window */ } }, [stage]);

  if (!open || typeof document === "undefined") return null;
  const close = () => { sound.current?.pause(); setStage("shut"); if (location.search.includes("newyear")) history.replaceState(null, "", location.pathname); };
  if (stage === "cover") return createPortal(
    <div className="ny" role="dialog" aria-modal="true" aria-label="Happy New Year">
      <div className="ny-body">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="ny-cover" src="/newyear/zen.webp" alt="Zen waving a sparkler" />
        <p>Zen has something for you.</p>
        <button type="button" className="btn btn-gold ny-go" onClick={() => { void sound.current?.play().catch(() => { /* sound is optional */ }); setStage("open"); }}>Open</button>
      </div>
    </div>, document.body);
  return createPortal(
    <div key="open" className="ny" role="dialog" aria-modal="true" aria-label="Happy New Year 2027">
      <div className="ny-rain" aria-hidden>{BITS.map((b, i) => (
        <i key={i} style={{ left: `${b.left}%`, width: b.bar ? b.size * 0.6 : b.size, height: b.bar ? b.size * 1.8 : b.size, background: b.colour, animationDelay: `${b.delay}s`, animationDuration: `${b.time}s` }} />))}</div>
      <div className="ny-body">
        {/* eslint-disable @next/next/no-img-element */}
        <img className="ny-mark" src="/brand/wordmark.png" alt="xenia sprint" />
        <h2>Happy New Year</h2>
        <svg className="ny-year" viewBox="0 0 760 290" role="img" aria-label="2027">
          {Array.from({ length: 12 }, (_, i) => <text key={i} x="380" y={262 - i} fill="#D9A400">2027</text>)}
          <text x="380" y="248" fill="#FFC800">2027</text>
        </svg>
        <div className="ny-crew">
          <img className="ny-friend" style={{ left: "0%" }} src="/mascot/cast/bunny.webp" alt="" />
          <img className="ny-friend" style={{ right: "0%" }} src="/mascot/cast/panda.webp" alt="" />
          <img className="ny-friend" style={{ left: "13%" }} src="/mascot/cast/bear.webp" alt="" />
          <img className="ny-friend" style={{ right: "13%" }} src="/mascot/cast/girl.webp" alt="" />
          <img className="ny-zen" src="/newyear/zen.webp" alt="Zen waving a sparkler" />
        </div>
        <p>A fresh start. January XP is yours to win.</p>
        <button type="button" className="btn btn-gold ny-go" onClick={close}>Start earning XP</button>
      </div>
    </div>, document.body);
}
