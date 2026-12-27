"use client";
import { Zen, type ZenMood } from "@/components/Zen";
// Zen, the Xenia Sprint bee. Every old pose name now maps to a mood of the animated vector character in Zen.tsx.
export type BeePose = "hero" | "welcome" | "celebrate" | "congrats" | "study" | "encourage" | "sleep" | "laptop" | "heart" | "doctor" | "grad" | "sprint" | "jog" | "cool" | "back" | "pack" | "shield" | "cheer" | "point";
const ALT: Record<BeePose, string> = {
  hero: "Zen the Xenia bee giving a thumbs up", welcome: "Zen the Xenia bee pointing the way", celebrate: "Zen cheering with arms up", congrats: "Zen holding a trophy",
  study: "Zen reading a book", encourage: "Zen thinking, encouraging you to try again", sleep: "Zen asleep", laptop: "Zen studying on a laptop", heart: "Zen holding a heart",
  doctor: "Zen dressed as a doctor", grad: "Zen graduating", sprint: "Zen sprinting", jog: "Zen running", cool: "Zen in sunglasses", back: "Zen from behind", pack: "Zen with a backpack",
  shield: "Zen with a shield", cheer: "Zen jumping with joy", point: "Zen pointing",
};
const MOOD: Record<BeePose, ZenMood> = { hero: "happy", welcome: "happy", celebrate: "cheer", congrats: "cheer", study: "happy", encourage: "think", sleep: "sleep", laptop: "happy", heart: "happy", doctor: "happy", grad: "cheer", sprint: "cheer", jog: "cheer", cool: "happy", back: "happy", pack: "happy", shield: "happy", cheer: "cheer", point: "happy" };

/** `size` is the rendered height in px. */
export function Bee({ pose = "welcome", size = 96, label, still = false }: { pose?: BeePose; size?: number; label?: string; still?: boolean }) {
  const mood = MOOD[pose] ?? "happy";
  const w = Math.round(size / 1.1);
  return <span className="inline-block shrink-0 align-middle" style={{ height: size, width: w }}><Zen mood={mood} size={w} wave={mood === "happy" && pose !== "back"} interactive={!still && size >= 56} still={still} label={label ?? ALT[pose]} /></span>;
}
