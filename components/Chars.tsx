"use client";
// The Xenia Sprint cast: friendly characters in the same glossy style as Zen the bee. Keys are the old character names, kept so saved profile pictures still work.
import { useEffect, useRef, useState } from "react";
import { ART, BEAR, EYES, type VecChar } from "@/lib/charData";
import { speakCrew } from "@/lib/crewVoice";

const POINTERS = ["bear", "cat", "bunny", "panda", "frog", "penguin", "girl", "fox"];
const STUNTS = ["st-point", "st-flip", "st-dance", "st-turn", "st-scoot", "st-shake", "st-jacks"];
const DUR: Record<string, number> = { "st-point": 2200, "st-flip": 1100, "st-dance": 2200, "st-turn": 1100, "st-scoot": 2400, "st-shake": 1000, "st-jacks": 1600 };
export type { VecChar };

const CSS = `
@keyframes ch-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3%)}}
@keyframes ch-sway{0%,100%{transform:rotate(-2.5deg)}50%{transform:rotate(2.5deg)}}
@keyframes ch-hop{0%,100%{transform:translateY(0) scale(1,1)}20%{transform:translateY(0) scale(1.05,.94)}45%{transform:translateY(-9%) scale(.97,1.04)}70%{transform:translateY(0) scale(1.04,.96)}}
@keyframes ch-pop{0%{transform:scale(1)}30%{transform:translateY(-12%) scale(.96,1.06)}60%{transform:translateY(0) scale(1.06,.94)}100%{transform:scale(1)}}
.ch{display:inline-block;transform-origin:50% 100%;-webkit-tap-highlight-color:transparent;cursor:pointer;user-select:none}
.ch-bob{animation:ch-bob 3.2s ease-in-out infinite}.ch-sway{animation:ch-sway 3.8s ease-in-out infinite}.ch-hop{animation:ch-hop 1.6s ease-in-out infinite}
.ch-poppin{animation:ch-pop .5s ease-out}

@keyframes ch-blink{0%,90%,100%{transform:scaleY(0)}93%,96%{transform:scaleY(1)}}
.ch-lid{position:absolute;transform-origin:50% 0;transform:scaleY(0);animation:ch-blink 4.6s infinite;pointer-events:none}
@media (prefers-reduced-motion:reduce){.ch-bob,.ch-sway,.ch-hop,.ch-poppin,.ch-lid,.st-point,.st-flip,.st-dance,.st-turn,.st-scoot,.st-shake,.st-jacks{animation:none}}
`;

export function Char({ name, size = 96, still = false, label, motion, face = false }: { name: VecChar; size?: number; still?: boolean; label?: string; motion?: "bob" | "sway" | "hop"; face?: boolean }) {
  const a = ART[name] ?? BEAR;
  const alt = label ?? a.label;
  const w = Math.round((size * a.w) / a.h);
  const [stunt, setStunt] = useState("");
  const busy = useRef(false);
  const play = () => { if (busy.current) return; const pool = POINTERS.includes(a.id) ? STUNTS : STUNTS.slice(1); const s = pool[Math.floor(Math.random() * pool.length)]; busy.current = true; setStunt(s); setTimeout(() => { setStunt(""); busy.current = false; }, DUR[s] + 80); };
  useEffect(() => {
    if (still || face || size < 70) return;
    let t: ReturnType<typeof setTimeout>;
    const next = () => { t = setTimeout(() => { play(); next(); }, 7000 + Math.random() * 9000); };
    next(); return () => clearTimeout(t);
  }, [still, face, size]); // eslint-disable-line react-hooks/exhaustive-deps
  if (face) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={`/mascot/cast/face-${a.id}.webp`} alt={alt} width={size} height={size} draggable={false} style={{ width: size, height: size, objectFit: "contain", pointerEvents: "none" }} />;
  }
  const cls = still ? "ch" : `ch ch-${motion ?? "bob"}`;
  const pointing = stunt === "st-point";
  const eyes = still || pointing ? [] : EYES[a.id] ?? [];
  const delay = ((a.id.charCodeAt(0) * 7) % 30) / 10;
  return (
    <>
      <style>{CSS}</style>
      <span className={`ch-st ${stunt}`} style={{ width: w, height: size }}>
      <span className={cls} style={{ position: "relative", width: w, height: size }}
        onClick={still ? undefined : () => { play(); speakCrew(a.id); }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/mascot/cast/${a.id}${pointing ? "-point" : ""}.webp`} alt={alt} draggable={false} style={pointing ? { height: size, width: "auto", maxWidth: "none", display: "block", position: "absolute", left: "50%", bottom: 0, transform: "translateX(-50%)" } : { width: w, height: size, display: "block" }} />
        {eyes.map(([x, y, rx, ry, col], i) => (
          <span key={i} aria-hidden className="ch-lid" style={{ left: `${(x - rx * 1.12) * 100}%`, top: `${(y - ry * 1.12) * 100}%`, width: `${rx * 2.24 * 100}%`, height: `${ry * 2.24 * 100}%`, background: `linear-gradient(transparent 60%, rgba(35,22,18,.6) 62%, rgba(35,22,18,.6) 67%, transparent 69%), radial-gradient(ellipse at 50% 50%, ${col} 0, ${col} 66%, transparent 98%)`, borderRadius: "50%", animationDelay: `${delay}s` }} />
        ))}
      </span>
      </span>
    </>
  );
}
