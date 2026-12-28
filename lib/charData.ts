// The cast list: plain data with no "use client", so server and client files can both read it.
export type VecChar = "beaker" | "capsule" | "cranio" | "femo" | "flexo" | "germina" | "heartley" | "helix" | "lungo" | "mito" | "nephra" | "neura" | "optic" | "scopey" | "stetho";
export const VEC_NAMES: VecChar[] = ["beaker", "capsule", "cranio", "femo", "flexo", "germina", "heartley", "helix", "lungo", "mito", "nephra", "neura", "optic", "scopey", "stetho"];

export type Art = { id: string; label: string; w: number; h: number };
const A = (id: string, label: string, w: number, h = 560): Art => ({ id, label, w, h });
export const BEAR = A("bear", "Bruno the bear", 356), CAT = A("cat", "Mimi the cat", 338), BUNNY = A("bunny", "Poppy the bunny", 379), PANDA = A("panda", "Panko the panda", 323),
  FROG = A("frog", "Fenn the frog", 315), PENGUIN = A("penguin", "Pebble the penguin", 329), FOX = A("fox", "Rusty the fox", 312), LION = A("lion", "Leo the lion", 274),
  GIRL = A("girl", "Amina", 256), PIG = A("pig", "Rosie the pig", 317), KOALA = A("koala", "Kiko the koala", 411), RACCOON = A("raccoon", "Bandit the raccoon", 358);
export const ART: Record<VecChar, Art> = {
  beaker: BEAR, capsule: CAT, cranio: BUNNY, femo: PANDA, flexo: FROG, germina: PENGUIN, heartley: FOX, helix: LION, lungo: PIG, mito: KOALA, nephra: RACCOON, neura: GIRL,
  // The last three keys reuse a character, so the cast has twelve distinct faces.
  optic: BEAR, scopey: CAT, stetho: PANDA,
};
/** One key per distinct character: use this when picking a random face. */
export const UNIQUE_CHARS: VecChar[] = ["beaker", "capsule", "cranio", "femo", "flexo", "germina", "heartley", "helix", "lungo", "mito", "nephra", "neura"];
export const CHAR_LABEL: Record<VecChar, string> = Object.fromEntries(VEC_NAMES.map((k) => [k, ART[k].label])) as Record<VecChar, string>;

