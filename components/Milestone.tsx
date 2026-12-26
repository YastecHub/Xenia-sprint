"use client";
import { useEffect, useState } from "react";
import { sfx } from "@/lib/sfx";
import { gate, useGate } from "@/lib/promptGate";

const KEY = "xs-party-100";
const UNTIL = Date.parse("2027-01-31T23:59:59+01:00");   // old news after this
const COLORS = ["#FFC800", "#FFFFFF", "#FFE27A", "#1CB0F6", "#FF4B91", "#58CC02"];
const BITS = Array.from({ length: 60 }, (_, i) => ({ left: (i * 41) % 100, delay: (i % 12) * 0.18, dur: 2.6 + (i % 5) * 0.45, c: COLORS[i % COLORS.length], w: 6 + (i % 4) * 2 }));
const NEWS = "Xenia Sprint just reached 100 learners. Come learn with us: https://www.xeniasprint.com";

/** A one-time party when the app is opened: confetti, the bee, a count up to 100 and a fanfare. */
export function Milestone() {
  const [open, setOpen] = useState(false);
  const [n, setN] = useState(0);
  const [burst, setBurst] = useState(0);
  const [copied, setCopied] = useState(false);
  const tour = useGate().tour;

  useEffect(() => {
    let due = false;
    try { due = Date.now() < UNTIL && !localStorage.getItem(KEY); } catch { /* private window */ }
    gate.set("party", due);   // the other announcements wait their turn
    if (!due || tour) return;
    const t = setTimeout(() => setOpen(true), 500);
    return () => clearTimeout(t);
  }, [tour]);

  useEffect(() => {
    if (!open) return;
    let frame = 0; const start = performance.now();
    const step = (now: number) => { const p = Math.min(1, (now - start) / 1600); setN(Math.round(100 * (1 - Math.pow(1 - p, 3)))); if (p < 1) frame = requestAnimationFrame(step); };
    frame = requestAnimationFrame(step);
    // Phones only allow sound after a touch: play now if we may, otherwise on the first touch.
    const cheer = () => { try { sfx.win(); setTimeout(() => sfx.fanfare(), 900); } catch { /* no sound */ } };
    const may = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive;
    if (may) cheer(); else window.addEventListener("pointerdown", cheer, { once: true });
    return () => { cancelAnimationFrame(frame); window.removeEventListener("pointerdown", cheer); };
  }, [open]);

  if (!open || tour) return null;
  const close = () => { try { localStorage.setItem(KEY, "1"); } catch { /* ignore */ } sfx.pop(); setOpen(false); gate.set("party", false); };
  const share = async () => {
    try { if (navigator.share) { await navigator.share({ text: NEWS }); return; } await navigator.clipboard.writeText(NEWS); setCopied(true); } catch { /* cancelled */ }
  };
  return (<div role="dialog" aria-modal="true" aria-label="We reached 100 learners" className="fixed inset-0 z-[130] grid place-items-center overflow-hidden p-5" style={{ background: "rgba(0,0,0,.78)" }}>
    <style>{`@keyframes ms-fall{0%{transform:translateY(-12vh) rotate(0)}100%{transform:translateY(112vh) rotate(720deg)}}
@keyframes ms-in{0%{transform:scale(.5) translateY(60px);opacity:0}65%{transform:scale(1.04);opacity:1}100%{transform:none;opacity:1}}
@keyframes ms-bee{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-12px) rotate(3deg)}}
.ms-card{animation:ms-in .6s cubic-bezier(.2,1.4,.4,1) both}.ms-bee{animation:ms-bee 1.6s ease-in-out infinite}.ms-bit{position:absolute;top:0;border-radius:2px;pointer-events:none;animation:ms-fall linear 2 both}
@media (prefers-reduced-motion:reduce){.ms-card,.ms-bee{animation:none}.ms-bit{display:none}}`}</style>
    <div className="ms-card relative w-full max-w-sm max-h-full overflow-y-auto rounded-[2rem] border-4 px-5 pb-4 pt-5 text-center" style={{ borderColor: "#FFC800", color: "#fff", background: "radial-gradient(circle at 50% 38%, #4a3b00 0%, #17130a 45%, #0b0b0d 100%)" }}>
      <div className="text-xs font-black uppercase tracking-[.3em]" style={{ color: "#FFC800" }}>We just reached</div>
      <div className="font-black tabular-nums leading-none" style={{ fontSize: "6.5rem", color: "#FFC800", textShadow: "0 6px 0 #8a6b00" }}>{n}</div>
      <div className="text-3xl font-black tracking-wide">LEARNERS</div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/mascot/celebrate.webp" alt="" onClick={() => { setBurst((b) => b + 1); sfx.win(); }} className="ms-bee mx-auto my-2 h-40 w-auto object-contain" />
      <p className="font-bold" style={{ color: "#e9e6da" }}>You are one of the reasons we got here. Thank you for learning with us.</p>
      <button type="button" onClick={close} className="mt-4 w-full min-h-12 rounded-2xl font-black text-black active:translate-y-1" style={{ background: "#FFC800", boxShadow: "0 5px 0 #a17e00" }}>LET&apos;S GO</button>
      <button type="button" onClick={share} className="mt-3 w-full min-h-11 font-black" style={{ color: "#FFC800" }}>{copied ? "COPIED" : "SHARE THE NEWS"}</button>
      <div className="text-[11px] font-bold" style={{ color: "#8f8a7a" }}>© 2026 Xenia Sprint</div>
    </div>
    <div key={burst} aria-hidden>{BITS.map((b, i) => <span key={i} className="ms-bit" style={{ left: `${b.left}%`, width: b.w, height: b.w * 1.8, background: b.c, animationDelay: `${b.delay - 0.4}s`, animationDuration: `${b.dur}s` }} />)}</div>
  </div>);
}
