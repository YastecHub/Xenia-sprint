"use client";
import { useEffect, useState } from "react";
// Zeni, the Xenia Sprint bee mascot, as 3D artwork. Every pose is a transparent cut-out; the bee gently bobs.
export type BeePose = "hero" | "welcome" | "celebrate" | "congrats" | "study" | "encourage" | "sleep" | "laptop" | "heart" | "doctor" | "grad" | "sprint" | "jog" | "cool" | "back" | "pack" | "shield" | "cheer" | "point";
const SIZES: Record<BeePose, [number, number]> = {"hero": [236, 289], "welcome": [266, 287], "celebrate": [248, 286], "congrats": [245, 289], "study": [236, 289], "encourage": [227, 250], "sleep": [282, 209], "laptop": [245, 235], "heart": [213, 250], "doctor": [230, 250], "grad": [225, 250], "sprint": [239, 250], "jog": [221, 250], "cool": [213, 250], "back": [227, 235], "pack": [209, 235], "shield": [227, 235], "cheer": [224, 235], "point": [214, 235]};
const ALT: Record<BeePose, string> = {
  hero: "Zeni the Xenia bee giving a thumbs up", welcome: "Zeni the Xenia bee pointing the way", celebrate: "Zeni cheering with arms up", congrats: "Zeni holding a trophy",
  study: "Zeni reading a book", encourage: "Zeni thinking, encouraging you to try again", sleep: "Zeni asleep", laptop: "Zeni studying on a laptop", heart: "Zeni holding a heart",
  doctor: "Zeni dressed as a doctor", grad: "Zeni graduating", sprint: "Zeni sprinting", jog: "Zeni running", cool: "Zeni in sunglasses", back: "Zeni from behind", pack: "Zeni with a backpack",
  shield: "Zeni with a shield", cheer: "Zeni jumping with joy", point: "Zeni pointing",
};
/** Poses that jump or run get a livelier motion than the calm bob. */
const LIVE: Partial<Record<BeePose, string>> = { celebrate: "mx-jump", cheer: "mx-jump", sprint: "mx-run", jog: "mx-run", sleep: "mx-sleep", congrats: "mx-pride" };

/** `size` is the rendered height in px. Zeni breathes, wiggles now and then, and jumps with sparkles when tapped. */
export function Bee({ pose = "welcome", size = 96, label, still = false }: { pose?: BeePose; size?: number; label?: string; still?: boolean }) {
  const [w, h] = SIZES[pose] ?? SIZES.welcome;
  const [fx, setFx] = useState<"" | "mx-wig" | "mx-tap">("");
  const [pop, setPop] = useState(0);
  useEffect(() => {
    if (still) return;
    let t: ReturnType<typeof setTimeout>;
    const next = () => { t = setTimeout(() => { setFx((f) => (f === "mx-tap" ? f : "mx-wig")); setTimeout(() => setFx((f) => (f === "mx-wig" ? "" : f)), 1000); next(); }, 5000 + Math.random() * 5000); };
    next(); return () => clearTimeout(t);
  }, [still]);
  const tap = () => { if (still) return; setFx("mx-tap"); setPop((n) => n + 1); setTimeout(() => setFx(""), 800); };
  const W = Math.round((size * w) / h);
  return (<span className={`bee-fx ${fx}`} onClick={tap} style={{ width: W, height: size }}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={`/mascot/${pose}.webp`} alt={label ?? ALT[pose]} width={W} height={size} className={`shrink-0 object-contain ${still ? "" : `mx ${LIVE[pose] ?? "mx-bob"}`}`} style={{ height: size, width: "auto" }} draggable={false} />
    {pop > 0 && <span key={pop} className="bee-sp" aria-hidden><i>✦</i><i>✦</i><i>✦</i></span>}
  </span>);
}
