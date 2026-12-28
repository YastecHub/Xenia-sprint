"use client";
import { useEffect, useState } from "react";
import { BEE_EYES, BEE_WINGS } from "@/lib/beeData";
import { speakCrew } from "@/lib/crewVoice";
// Zen, the Xenia Sprint bee mascot, as 3D artwork. Every pose is a transparent cut-out; the bee gently bobs.
export type BeePose = "hero" | "welcome" | "celebrate" | "congrats" | "study" | "encourage" | "sleep" | "laptop" | "heart" | "doctor" | "grad" | "sprint" | "jog" | "cool" | "back" | "pack" | "shield" | "cheer" | "point" | "think" | "wave" | "pointer";
const SIZES: Record<BeePose, [number, number]> = { "pointer": [681, 800],"hero": [236, 289], "welcome": [266, 287], "celebrate": [248, 286], "congrats": [245, 289], "study": [236, 289], "encourage": [658, 800], "sleep": [800, 790], "laptop": [245, 235], "heart": [213, 250], "doctor": [230, 250], "grad": [225, 250], "sprint": [239, 250], "jog": [221, 250], "cool": [213, 250], "back": [227, 235], "pack": [209, 235], "shield": [227, 235], "cheer": [224, 235], "point": [214, 235], "think": [665, 800], "wave": [675, 800]};
const ALT: Record<BeePose, string> = {
  hero: "Zen the Xenia bee giving a thumbs up", welcome: "Zen the Xenia bee pointing the way", celebrate: "Zen cheering with arms up", congrats: "Zen holding a trophy",
  study: "Zen reading a book", encourage: "Zen thinking, encouraging you to try again", sleep: "Zen asleep", laptop: "Zen studying on a laptop", heart: "Zen holding a heart",
  doctor: "Zen dressed as a doctor", grad: "Zen graduating", sprint: "Zen sprinting", jog: "Zen running", cool: "Zen in sunglasses", back: "Zen from behind", pack: "Zen with a backpack",
  shield: "Zen with a shield", think: "Zen thinking with a question mark", pointer: "Zen pointing and winking", wave: "Zen waving hello", cheer: "Zen jumping with joy", point: "Zen pointing",
};
/** Poses that jump or run get a livelier motion than the calm bob. */
const LIVE: Partial<Record<BeePose, string>> = { celebrate: "mx-jump", cheer: "mx-jump", sprint: "mx-run", jog: "mx-run", sleep: "mx-sleep", congrats: "mx-pride" };

const STUNTS = ["st-point", "st-flip", "st-dance", "st-turn", "st-scoot", "st-shake", "st-jacks"];
const DUR: Record<string, number> = { "st-point": 2200, "mx-wig": 1000, "st-flip": 1100, "st-dance": 2200, "st-turn": 1100, "st-scoot": 2400, "st-shake": 1000, "st-jacks": 1600 };
/** `size` is the rendered height in px. Zen breathes, wiggles now and then, and jumps with sparkles when tapped. */
export function Bee({ pose = "welcome", size = 96, label, still = false }: { pose?: BeePose; size?: number; label?: string; still?: boolean }) {
  const [w, h] = SIZES[pose] ?? SIZES.welcome;
  const [fx, setFx] = useState<string>("");
  const [pop, setPop] = useState(0);
  useEffect(() => {
    if (still) return;
    let t: ReturnType<typeof setTimeout>;
    const next = () => { t = setTimeout(() => {
      const pick = Math.random() < 0.5 ? "mx-wig" : STUNTS[Math.floor(Math.random() * STUNTS.length)];
      setFx((f) => (f === "" ? pick : f)); setTimeout(() => setFx((f) => (f === "mx-tap" ? f : "")), DUR[pick] ?? 1000); next();
    }, 5000 + Math.random() * 6000); };
    next(); return () => clearTimeout(t);
  }, [still]);
  const tap = () => { if (still) return; if (size >= 110) speakCrew("zen"); setFx("mx-tap"); setPop((n) => n + 1); setTimeout(() => setFx(""), 800); };
  const W = Math.round((size * w) / h);
  const flip = pose === "wave" && !still;                      // two hand positions swapped, so the hand really waves
  const pointing = fx === "st-point" && !still && size >= 90;     // now and then Zen points and winks
  const wing = flip || pointing ? undefined : BEE_WINGS[pose]; const eyes = flip || pointing ? [] : BEE_EYES[pose] ?? [];
  return (<span className={`bee-fx ${fx}`} onClick={tap} style={{ width: W, height: size }}>
    <span className={still ? "" : `mx ${LIVE[pose] ?? "mx-bob"}`} style={{ display: "block", position: "relative", width: W, height: size }}>
      {wing && !still && (["l", "r"] as const).map((s) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={s} src={`/mascot/${pose}-w${s}.webp`} alt="" aria-hidden draggable={false} className={`bee-wing bee-wing-${s}`} style={{ position: "absolute", left: 0, top: 0, width: W, height: size, transformOrigin: `${wing[s][0] * 100}% ${wing[s][1] * 100}%` }} />
      ))}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={pointing ? "/mascot/pointer.webp" : flip ? "/mascot/wave-1.webp" : `/mascot/${pose}${wing && !still ? "-b" : ""}.webp`} alt={label ?? ALT[pose]} width={W} height={size} className={`shrink-0 object-contain ${flip ? "bee-wv-a" : ""}`} style={{ position: "relative", display: "block", height: size, width: W }} draggable={false} />
      {flip && /* eslint-disable-next-line @next/next/no-img-element */ <img src="/mascot/wave-2.webp" alt="" aria-hidden draggable={false} className="bee-wv-b" style={{ position: "absolute", left: 0, top: 0, width: W, height: size, objectFit: "contain" }} />}
      {!still && eyes.map(([x, y, rx, ry, col], i) => (
        <span key={i} aria-hidden className="bee-lid" style={{ left: `${(x - rx * 1.1) * 100}%`, top: `${(y - ry * 1.1) * 100}%`, width: `${rx * 2.2 * 100}%`, height: `${ry * 2.2 * 100}%`, background: `linear-gradient(transparent 58%, rgba(40,25,10,.6) 61%, rgba(40,25,10,.6) 67%, transparent 70%), radial-gradient(ellipse at 50% 50%, ${col} 0, ${col} 66%, transparent 98%)` }} />
      ))}
    </span>
    {pop > 0 && <span key={pop} className="bee-sp" aria-hidden><i>✦</i><i>✦</i><i>✦</i></span>}
  </span>);
}
