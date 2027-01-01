// The cast list: plain data with no "use client", so server and client files can both read it.
export type VecChar = "beaker" | "capsule" | "cranio" | "femo" | "flexo" | "germina" | "heartley" | "helix" | "lungo" | "mito" | "nephra" | "neura" | "optic" | "scopey" | "stetho" | "tembo" | "tobi" | "ada";
export const VEC_NAMES: VecChar[] = ["beaker", "capsule", "cranio", "femo", "flexo", "germina", "heartley", "helix", "lungo", "mito", "nephra", "neura", "optic", "scopey", "stetho", "tembo", "tobi", "ada"];

export type Art = { id: string; label: string; w: number; h: number };
/** Eye positions as fractions of the full picture: [x, y, half-width, half-height, lid colour]. Used to draw blinking eyelids. */
export const EYES: Record<string, [number, number, number, number, string][]> = {"bear": [[0.4593, 0.2272, 0.058, 0.045, "#ae5b22"], [0.7105, 0.252, 0.0623, 0.0436, "#cb7734"]], "cat": [[0.3732, 0.2203, 0.0707, 0.045, "#fba42f"], [0.641, 0.263, 0.0856, 0.045, "#fcb03d"]], "bunny": [[0.3669, 0.2699, 0.0698, 0.054, "#eae5e3"], [0.6262, 0.3014, 0.0731, 0.0495, "#f2edeb"]], "panda": [[0.3657, 0.2519, 0.0741, 0.0405, "#26211f"], [0.6583, 0.2699, 0.0702, 0.0495, "#26211f"]], "frog": [[0.2971, 0.1866, 0.0998, 0.0607, "#b4dc0a"], [0.7203, 0.227, 0.0918, 0.0607, "#87ad1c"]], "penguin": [[0.3216, 0.2587, 0.0612, 0.045, "#eae5e6"], [0.6389, 0.2497, 0.0803, 0.0472, "#e9e5e7"]], "fox": [[0.321, 0.2385, 0.0808, 0.045, "#f96c07"], [0.5837, 0.2767, 0.0687, 0.0383, "#f36306"]], "lion": [[0.4524, 0.2404, 0.078, 0.0315, "#f8bc1c"], [0.7001, 0.2561, 0.0596, 0.0315, "#edb116"]], "girl": [[0.4147, 0.1979, 0.0541, 0.0225, "#a6572f"], [0.6283, 0.2091, 0.0591, 0.0225, "#ae5d35"]], "pig": [[0.3725, 0.2293, 0.0635, 0.0382, "#f5c1bc"], [0.6543, 0.2518, 0.0675, 0.036, "#f8bfb7"]], "koala": [[0.3578, 0.2675, 0.0613, 0.0382, "#a09ea7"], [0.6121, 0.2945, 0.0613, 0.0382, "#a39ea3"]], "raccoon": [[0.3122, 0.2587, 0.0563, 0.0427, "#15100e"], [0.5583, 0.3014, 0.0703, 0.045, "#857a70"]]};
const A = (id: string, label: string, w: number, h = 560): Art => ({ id, label, w, h });
export const BEAR = A("bear", "Bruno the bear", 356), CAT = A("cat", "Mimi the cat", 338), BUNNY = A("bunny", "Poppy the bunny", 379), PANDA = A("panda", "Panko the panda", 323),
  FROG = A("frog", "Fenn the frog", 315), PENGUIN = A("penguin", "Pebble the penguin", 329), FOX = A("fox", "Rusty the fox", 312), LION = A("lion", "Leo the lion", 274),
  GIRL = A("girl", "Amina", 256), PIG = A("pig", "Rosie the pig", 317), KOALA = A("koala", "Kiko the koala", 411), RACCOON = A("raccoon", "Bandit the raccoon", 358),
  ELEPHANT = A("elephant", "Tembo the elephant", 397), BOY = A("boy", "Tobi", 295), BRAIDS = A("braids", "Ada", 276);
export const ART: Record<VecChar, Art> = {
  beaker: BEAR, capsule: CAT, cranio: BUNNY, femo: PANDA, flexo: FROG, germina: PENGUIN, heartley: FOX, helix: LION, lungo: PIG, mito: KOALA, nephra: RACCOON, neura: GIRL,
  // The last three keys reuse a character, so the cast has twelve distinct faces.
  optic: BEAR, scopey: CAT, stetho: PANDA, tembo: ELEPHANT, tobi: BOY, ada: BRAIDS,
};
/** One key per distinct character: use this when picking a random face. */
export const UNIQUE_CHARS: VecChar[] = ["beaker", "capsule", "cranio", "femo", "flexo", "germina", "heartley", "helix", "lungo", "mito", "nephra", "neura", "tembo", "tobi", "ada"];
export const CHAR_LABEL: Record<VecChar, string> = Object.fromEntries(VEC_NAMES.map((k) => [k, ART[k].label])) as Record<VecChar, string>;


/** The characters with the most motion (they point and wink, or jump). Random picks across the app come from this list. */
export const LIVELY: VecChar[] = ["beaker", "capsule", "cranio", "femo", "flexo", "germina", "heartley", "neura", "lungo", "tembo", "tobi", "ada"];
