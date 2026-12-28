"use client";
import { useEffect, useState } from "react";
import { sfx } from "@/lib/sfx";
import { gate, useGate } from "@/lib/promptGate";

const KEY = "xs-party-250-white";   // new key: everyone sees the white design once, even if they closed the old black one
const UNTIL = Date.parse("2027-01-31T23:59:59+01:00");   // old news after this
const COLORS = ["#FFC800", "#FFE27A", "#1CB0F6", "#FF4B91", "#58CC02", "#CE82FF"];
const BITS = Array.from({ length: 60 }, (_, i) => ({ left: (i * 41) % 100, delay: (i % 12) * 0.18, dur: 2.6 + (i % 5) * 0.45, c: COLORS[i % COLORS.length], w: 6 + (i % 4) * 2 }));
const NEWS = "Xenia Sprint just reached 250 learners. Come learn with us: https://www.xeniasprint.com";

/** A one-time party when the app is opened: confetti, the bee, a count up to 250 and a fanfare. */
export function Milestone() {
  const [open, setOpen] = useState(false);
  const [n, setN] = useState(0);
  const [burst, setBurst] = useState(0);
  const [copied, setCopied] = useState(false);
  const tour = useGate().tour;

  useEffect(() => {
    let due = false;
    try { due = Date.now() < UNTIL && !localStorage.getItem(KEY); } catch { /* private window */ }
    if (new URLSearchParams(location.search).get("party") === "preview") due = true;   // owner preview: nothing is saved as seen
    gate.set("party", due);   // the other announcements wait their turn
    if (!due || tour) return;
    const t = setTimeout(() => setOpen(true), 500);
    return () => clearTimeout(t);
  }, [tour]);

  useEffect(() => {
    if (!open) return;
    let frame = 0; const start = performance.now();
    const step = (now: number) => { const p = Math.min(1, (now - start) / 1900); setN(Math.round(250 * (1 - Math.pow(1 - p, 3)))); if (p < 1) frame = requestAnimationFrame(step); };
    frame = requestAnimationFrame(step);
    // Phones only allow sound after a touch: play now if we may, otherwise on the first touch.
    const cheer = () => { try { sfx.win(); setTimeout(() => sfx.fanfare(), 900); } catch { /* no sound */ } };
    const may = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive;
    if (may) cheer(); else window.addEventListener("pointerdown", cheer, { once: true });
    return () => { cancelAnimationFrame(frame); window.removeEventListener("pointerdown", cheer); };
  }, [open]);

  if (!open || tour) return null;
  const close = () => { try { if (new URLSearchParams(location.search).get("party") !== "preview") localStorage.setItem(KEY, "1"); } catch { /* ignore */ } sfx.pop(); setOpen(false); gate.set("party", false); };
  const share = async () => {
    try { if (navigator.share) { await navigator.share({ text: NEWS }); return; } await navigator.clipboard.writeText(NEWS); setCopied(true); } catch { /* cancelled */ }
  };
  return (<div role="dialog" aria-modal="true" aria-label="We reached 250 learners" className="fixed inset-0 z-[130] grid place-items-center overflow-hidden p-5" style={{ background: "#fff", color: "#111" }}>
    <style>{`@keyframes ms-fall{0%{transform:translateY(-12vh) rotate(0)}100%{transform:translateY(112vh) rotate(720deg)}}
@keyframes ms-in{0%{transform:scale(.9) translateY(30px);opacity:0}100%{transform:none;opacity:1}}
.ms-card{animation:ms-in .5s ease-out both}.ms-bit{position:absolute;top:0;border-radius:2px;pointer-events:none;animation:ms-fall linear 2 both}
@media (prefers-reduced-motion:reduce){.ms-card{animation:none}.ms-bit{display:none}}`}</style>
    <div className="ms-card relative w-full max-w-sm max-h-full overflow-y-auto px-2 pb-4 pt-3 text-center">
      <div className="text-sm font-black" style={{ letterSpacing: ".22em" }}>XENIA <span style={{ color: "#E0A800" }}>SPRINT</span></div>
      <div className="mt-3 font-black tabular-nums leading-none" style={{ fontSize: "7rem", letterSpacing: "-.03em" }}>{n}<span style={{ color: "#FFC800" }}>+</span></div>
      <div className="text-2xl font-black leading-tight">learners already sprinting</div>
      <p className="mt-2 font-semibold" style={{ color: "#666" }}>Thank you for learning with us. You are one of the reasons we got here.</p>
      <div onClick={() => { setBurst((x) => x + 1); sfx.win(); }} style={{ position: "relative", margin: "12px auto 0", height: 190, width: "100%", display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/mascot/cast/bear.webp" alt="" aria-hidden style={{ position: "absolute", bottom: 0, left: 0, height: 128, width: "auto" }} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/mascot/cast/girl.webp" alt="" aria-hidden style={{ position: "absolute", bottom: 0, left: "17%", height: 160, width: "auto" }} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/mascot/wave-1.webp" alt="" aria-hidden style={{ position: "relative", zIndex: 2, height: 190, width: "auto" }} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/mascot/cast/panda.webp" alt="" aria-hidden style={{ position: "absolute", bottom: 0, right: "17%", height: 160, width: "auto" }} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/mascot/cast/fox.webp" alt="" aria-hidden style={{ position: "absolute", bottom: 0, right: 0, height: 128, width: "auto" }} />
      </div>
      <button type="button" onClick={close} className="mt-5 w-full min-h-14 rounded-2xl font-black uppercase tracking-wide active:translate-y-1" style={{ background: "#FFC800", color: "#111", boxShadow: "0 5px 0 #D9A600" }}>Let&apos;s go</button>
      <button type="button" onClick={share} className="mt-3 w-full min-h-11 font-black" style={{ color: "#B98900" }}>{copied ? "Copied" : "Share the news"}</button>
      <div className="text-[11px] font-bold" style={{ color: "#999" }}>© 2026 Xenia Sprint</div>
    </div>
    <div key={burst} aria-hidden>{BITS.map((b, i) => <span key={i} className="ms-bit" style={{ left: `${b.left}%`, width: b.w, height: b.w * 1.8, background: b.c, animationDelay: `${b.delay - 0.4}s`, animationDuration: `${b.dur}s` }} />)}</div>
  </div>);
}
