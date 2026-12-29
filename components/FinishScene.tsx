"use client";
import { Bee, type BeePose } from "@/components/Bee";

/** Every finish screen shares this: a soft glow in the screen's own colour, a little confetti, and a trio of mascots standing together. */
export type SceneKind = "complete" | "perfect" | "clinical" | "test" | "boss" | "unlock" | "league";

type Who = { zen: BeePose } | { cast: string };
const ZEN = (p: BeePose): Who => ({ zen: p });
const CAST = (c: string): Who => ({ cast: c });

/** left, centre, right. The centre one is bigger; the three differ on every screen. */
export const LINEUP: Record<SceneKind, [Who, Who, Who]> = {
  complete: [CAST("fox"), ZEN("celebrate"), CAST("panda")],
  perfect: [CAST("lion"), ZEN("congrats"), CAST("bunny")],
  clinical: [CAST("cat"), ZEN("doctor"), CAST("koala")],
  test: [CAST("girl"), ZEN("grad"), CAST("raccoon")],
  boss: [CAST("bear"), ZEN("hero"), CAST("penguin")],
  unlock: [CAST("frog-point"), ZEN("point"), CAST("girl-point")],
  league: [CAST("pig"), ZEN("cheer"), CAST("bunny-point")],
};
/** The accent colour of each screen, used for the glow, the confetti and the title. */
export const ACCENT: Record<SceneKind, { c: string; ink: string; confetti: string[] }> = {
  complete: { c: "#FFC800", ink: "#8A6500", confetti: ["#FFC800", "#58CC02", "#1CB0F6", "#FF4B6E", "#A560FF"] },
  perfect: { c: "#F5B800", ink: "#8A6500", confetti: ["#FFC800", "#FFE066", "#FF9600", "#FFFFFF", "#F5B800"] },
  clinical: { c: "#00B894", ink: "#00674F", confetti: ["#00B894", "#58CC02", "#1CB0F6", "#B6F0CF", "#FFC800"] },
  test: { c: "#1CB0F6", ink: "#0B6C9B", confetti: ["#1CB0F6", "#7DD3FC", "#FFC800", "#58CC02", "#A560FF"] },
  boss: { c: "#A560FF", ink: "#5B22A8", confetti: ["#A560FF", "#FF4B6E", "#FFC800", "#1CB0F6", "#FF9600"] },
  unlock: { c: "#FFC800", ink: "#8A6500", confetti: ["#FFC800", "#FFE066", "#FF9600", "#1CB0F6", "#58CC02"] },
  league: { c: "#1CB0F6", ink: "#0B6C9B", confetti: ["#1CB0F6", "#FFC800", "#FF4B6E", "#58CC02", "#A560FF"] },
};

/** A calm rain of confetti: a couple of dozen pieces, each with its own speed and sway. */
export function Confetti({ colors, count = 24 }: { colors: string[]; count?: number }) {
  return (<div className="fc-wrap" aria-hidden>{Array.from({ length: count }, (_, i) => {
    const r = (n: number) => ((i * 9301 + n * 49297) % 233280) / 233280;
    return <span key={i} className="fc" style={{ left: `${r(1) * 100}%`, background: colors[i % colors.length], width: 6 + r(2) * 6, height: 9 + r(3) * 8, borderRadius: i % 3 === 0 ? 99 : 2, animationDuration: `${5 + r(4) * 4}s`, animationDelay: `${-r(5) * 8}s`, ["--sw" as string]: `${(r(6) - 0.5) * 70}px`, ["--rt" as string]: `${360 + r(7) * 540}deg` }} />;
  })}</div>);
}

function Figure({ who, h, delay }: { who: Who; h: number; delay: number }) {
  if ("zen" in who) return <div className="fs-fig" style={{ animationDelay: `${delay}ms` }}><Bee pose={who.zen} size={h} still /></div>;
  const name = who.cast;
  // eslint-disable-next-line @next/next/no-img-element
  return <div className="fs-fig" style={{ animationDelay: `${delay}ms` }}><img src={`/mascot/cast/${name}.webp`} alt="" height={h} style={{ height: h, width: "auto" }} draggable={false} /></div>;
}

/** Three mascots standing side by side on a soft shadow. */
export function Lineup({ kind, size = 210 }: { kind: SceneKind; size?: number }) {
  const [l, c, r] = LINEUP[kind];
  return (<div className="fs-line" aria-hidden>
    <div className="fs-side fs-l"><Figure who={l} h={Math.round(size * 0.78)} delay={250} /></div>
    <div className="fs-mid"><Figure who={c} h={size} delay={0} /></div>
    <div className="fs-side fs-r"><Figure who={r} h={Math.round(size * 0.78)} delay={400} /></div>
    <span className="fs-ground" />
  </div>);
}

/** Full-screen backdrop on the app's own background colour with a soft glow of the screen's accent. */
export function SceneBackdrop({ kind, children, z = 85 }: { kind: SceneKind; children: React.ReactNode; z?: number }) {
  const a = ACCENT[kind];
  return (<div className="fixed inset-0 flex flex-col overflow-hidden bg-paper" style={{ zIndex: z, ["--ac" as string]: a.c, ["--ink" as string]: a.ink }}>
    <div className="fs-glow" aria-hidden />
    <Confetti colors={a.confetti} />
    {children}
  </div>);
}
