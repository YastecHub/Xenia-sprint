"use client";
// The Xenia Sprint cast: friendly characters in the same glossy style as Zen the bee. Keys are the old character names, kept so saved profile pictures still work.
import { ART, BEAR, type VecChar } from "@/lib/charData";
export type { VecChar };

const CSS = `
@keyframes ch-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3%)}}
@keyframes ch-sway{0%,100%{transform:rotate(-2.5deg)}50%{transform:rotate(2.5deg)}}
@keyframes ch-hop{0%,100%{transform:translateY(0) scale(1,1)}20%{transform:translateY(0) scale(1.05,.94)}45%{transform:translateY(-9%) scale(.97,1.04)}70%{transform:translateY(0) scale(1.04,.96)}}
@keyframes ch-pop{0%{transform:scale(1)}30%{transform:translateY(-12%) scale(.96,1.06)}60%{transform:translateY(0) scale(1.06,.94)}100%{transform:scale(1)}}
.ch{display:inline-block;transform-origin:50% 100%;-webkit-tap-highlight-color:transparent;cursor:pointer;user-select:none}
.ch-bob{animation:ch-bob 3.2s ease-in-out infinite}.ch-sway{animation:ch-sway 3.8s ease-in-out infinite}.ch-hop{animation:ch-hop 1.6s ease-in-out infinite}
.ch-poppin{animation:ch-pop .5s ease-out}
@media (prefers-reduced-motion:reduce){.ch-bob,.ch-sway,.ch-hop,.ch-poppin{animation:none}}
`;

export function Char({ name, size = 96, still = false, label, motion, face = false }: { name: VecChar; size?: number; still?: boolean; label?: string; motion?: "bob" | "sway" | "hop"; face?: boolean }) {
  const a = ART[name] ?? BEAR;
  const alt = label ?? a.label;
  if (face) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={`/mascot/cast/face-${a.id}.webp`} alt={alt} width={size} height={size} draggable={false} style={{ width: size, height: size, objectFit: "contain", pointerEvents: "none" }} />;
  }
  const w = Math.round((size * a.w) / a.h);
  const cls = still ? "ch" : `ch ch-${motion ?? "bob"}`;
  return (
    <>
      <style>{CSS}</style>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className={cls}
        src={`/mascot/cast/${a.id}.webp`}
        alt={alt}
        width={w}
        height={size}
        draggable={false}
        style={{ width: w, height: size }}
        onClick={still ? undefined : (e) => { const el = e.currentTarget; el.classList.remove("ch-poppin"); void el.offsetWidth; el.classList.add("ch-poppin"); }}
      />
    </>
  );
}
