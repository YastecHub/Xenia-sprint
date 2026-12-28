// Chooses the drawings for a section's preview picture from the words in its title and notes.
import rules from "./pictureRules.json";
import { sectionMap, clip } from "./sectionMap";

const RULES = (rules as string[][]).map(([p, icon]) => ({ re: new RegExp(`\\b(${p})`, "i"), all: new RegExp(`\\b(${p})`, "gi"), icon: icon.replace(":", "-") }));
export const FALLBACK = "mdi-book-open-page-variant";

export const iconFor = (text: string): string | null => RULES.find((r) => r.re.test(text))?.icon ?? null;

/** The main drawing of a section: from its title, else from whatever its notes talk about most. */
export function heroIcon(title: string, body = ""): string {
  const own = iconFor(title);
  if (own) return own;
  let best = FALLBACK, most = 0;
  const text = body.replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/^>.*$/gm, "");
  for (const r of RULES) { const n = text.match(r.all)?.length ?? 0; if (n > most) { most = n; best = r.icon; } }
  return best;
}

export type Tile = { label: string; value: string; icon: string };
const GENERIC = /^(more )?(key points?|in short|summary|overview|core idea|introduction|notes?|details?)\b/i;

/** Up to six small drawings, each with a very short label. */
export function tiles(body: string, hero: string): Tile[] {
  const groups = sectionMap(body);
  const named = groups.filter((g) => !GENERIC.test(g.title));
  const raw = named.length >= 3
    ? named.map((g) => ({ label: g.title, note: "" }))
    : groups.flatMap((g) => g.items);
  return raw.slice(0, 6).map((x) => {
    const label = x.label.replace(/^[\divx]+(\.\d+)*[.)]?\s+/i, "");
    return { label: clip(label, 34), value: x.note.length <= 24 ? x.note : "", icon: iconFor(label) ?? iconFor(x.note) ?? hero };
  });
}

/** The labelled artwork a section already has, if any. */
export const artOf = (body: string): string | null => /!\[[^\]]*\]\((\/media\/ill-[a-z0-9-]+)/.exec(body)?.[1] ?? null;
