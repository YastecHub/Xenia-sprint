"use client";
// The Xenia Sprint cast: friendly characters in the same glossy style as Zen the bee. Keys are the old character names, kept so saved profile pictures still work.
export type VecChar = "beaker" | "capsule" | "cranio" | "femo" | "flexo" | "germina" | "heartley" | "helix" | "lungo" | "mito" | "nephra" | "neura" | "optic" | "scopey" | "stetho";
export const VEC_NAMES: VecChar[] = ["beaker", "capsule", "cranio", "femo", "flexo", "germina", "heartley", "helix", "lungo", "mito", "nephra", "neura", "optic", "scopey", "stetho"];

type Art = { id: string; label: string; w: number; h: number };
const A = (id: string, label: string, w: number, h = 560): Art => ({ id, label, w, h });
const BEAR = A("bear", "Bruno the bear", 356), CAT = A("cat", "Mimi the cat", 338), BUNNY = A("bunny", "Poppy the bunny", 379), PANDA = A("panda", "Panko the panda", 323),
  FROG = A("frog", "Fenn the frog", 315), PENGUIN = A("penguin", "Pebble the penguin", 329), FOX = A("fox", "Rusty the fox", 312), LION = A("lion", "Leo the lion", 274),
  GIRL = A("girl", "Amina", 256), PIG = A("pig", "Rosie the pig", 317), KOALA = A("koala", "Kiko the koala", 411), RACCOON = A("raccoon", "Bandit the raccoon", 358);
const ART: Record<VecChar, Art> = {
  beaker: BEAR, capsule: CAT, cranio: BUNNY, femo: PANDA, flexo: FROG, germina: PENGUIN, heartley: FOX, helix: LION, lungo: PIG, mito: KOALA, nephra: RACCOON, neura: GIRL,
  // The last three keys reuse a character, so the cast has twelve distinct faces.
  optic: BEAR, scopey: CAT, stetho: PANDA,
};
/** One key per distinct character: use this when picking a random face. */
export const UNIQUE_CHARS: VecChar[] = ["beaker", "capsule", "cranio", "femo", "flexo", "germina", "heartley", "helix", "lungo", "mito", "nephra", "neura"];
export const CHAR_LABEL: Record<VecChar, string> = Object.fromEntries(VEC_NAMES.map((k) => [k, ART[k].label])) as Record<VecChar, string>;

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
