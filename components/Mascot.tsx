import { Bee } from "@/components/Bee";
import { Char } from "@/components/Chars";
import { CHAR_LABEL, LIVELY, UNIQUE_CHARS, type VecChar } from "@/lib/charData";

export type CharName = "beaker" | "blitz" | "capsule" | "cranio" | "femo" | "flexo" | "germina" | "heartley" | "helix" | "lungo" | "mito" | "nephra" | "neura" | "optic" | "scopey" | "stetho" | "tembo" | "tobi" | "ada";
const SIZES: Record<CharName, [number, number]> = {"tembo": [397, 560], "tobi": [295, 560], "ada": [276, 560], "beaker": [196, 256], "blitz": [241, 317], "capsule": [196, 283], "cranio": [205, 273], "femo": [185, 296], "flexo": [245, 259], "germina": [237, 270], "heartley": [214, 237], "helix": [215, 262], "lungo": [237, 251], "mito": [228, 261], "nephra": [219, 253], "neura": [229, 247], "optic": [219, 230], "scopey": [218, 292], "stetho": [223, 311]};
export const CHAR_NAMES = Object.keys(SIZES) as CharName[];
/** Blitz (the bee) plus the twelve distinct characters, for pickers and rotations. Old keys still render for saved profile pictures. */
export const PICK_NAMES = ["blitz", ...UNIQUE_CHARS] as CharName[];
/** Characters used for random spots (map, answers, rotations): the ones with the most motion. */
export const LIVELY_NAMES = LIVELY as CharName[];
const LABEL: Record<CharName, string> = { tembo: "Tembo", tobi: "Tobi", ada: "Ada", blitz: "Blitz", heartley: "Heartley", neura: "Neura", femo: "Femo", lungo: "Lungo", nephra: "Nephra", flexo: "Flexo", mito: "Mito", helix: "Helix", beaker: "Beaker", scopey: "Scopey", cranio: "Cranio", optic: "Optic", capsule: "Capsule", germina: "Germina", stetho: "Professor Stetho" };
const MOTION = ["mx-bob", "mx-sway", "mx-hop"];
/** One of the 3D Xenia characters. `size` is the rendered height in px. Motion picks a gentle idle loop. */
export function Mascot({ name, size = 96, motion, label, still = false }: { name: CharName; size?: number; motion?: "bob" | "sway" | "hop"; label?: string; still?: boolean }) {
  void SIZES; void MOTION; void LABEL;
  if (name === "blitz") return <Bee pose={motion === "hop" ? "cheer" : "welcome"} size={size} still={still} label={label ?? "Zen the Xenia bee"} />;
  return <Char name={name as VecChar} size={size} still={still} label={label ?? CHAR_LABEL[name as VecChar] ?? LABEL[name]} motion={motion} />;
}
export { Bee };
/** A character picked from a stable key, so the same question or achievement always shows the same face. */
export function pickChar(key: string | number, skip: CharName[] = []): CharName {
  const pool = (LIVELY as CharName[]).filter((c) => !skip.includes(c));
  let h = 0; for (const ch of String(key)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return pool[h % pool.length];
}

/** A character that pops over the top edge of the answer sheet on roughly one question in three. */
export function FbMascot({ id, ok }: { id: string; ok: boolean }) {
  let h = 0; for (const ch of id) h = (h * 17 + ch.charCodeAt(0)) >>> 0;
  if (h % 3 !== 0) return null;
  return (<span className="fb-mascot" aria-hidden>{ok ? <Mascot name={pickChar(id, ["germina"])} size={84} motion="hop" label="" /> : <Bee pose="encourage" size={84} label="" />}</span>);
}
