"use client";
import { Zeni, type ZeniMood } from "@/components/Zeni";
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

/** Which Zeni mood each old pose stands for. */
const MOOD: Record<BeePose, ZeniMood> = { hero: "happy", welcome: "happy", celebrate: "cheer", congrats: "cheer", study: "happy", encourage: "think", sleep: "sleep", laptop: "happy", heart: "happy", doctor: "happy", grad: "cheer", sprint: "cheer", jog: "cheer", cool: "happy", back: "happy", pack: "happy", shield: "happy", cheer: "cheer", point: "happy" };

/** `size` is the rendered height in px. The mascot is Zeni, drawn and animated in code (see Zeni.tsx). */
export function Bee({ pose = "welcome", size = 96, label, still = false }: { pose?: BeePose; size?: number; label?: string; still?: boolean }) {
  const mood = MOOD[pose] ?? "happy";
  return <span className="inline-block shrink-0 align-middle" style={{ height: size, width: Math.round(size / 1.1) }}><Zeni mood={mood} size={Math.round(size / 1.1)} wave={mood === "happy" && pose !== "back"} interactive={!still && size >= 70} still={still} label={label ?? ALT[pose]} /></span>;
}
