// Chooses the drawings for a section's preview picture from the words in its title and notes.
import rules from "./pictureRules.json";
import { sectionMap, clip } from "./sectionMap";

const RULES = (rules as string[][]).map(([p, icon]) => ({ re: new RegExp(`\\b(${p})`, "i"), all: new RegExp(`\\b(${p})`, "gi"), icon: icon.replace(":", "-") }));
/** A small key-point badge for ideas with no matching drawing, so tiles never all repeat the big picture. */
export const TILE_FALLBACK = "mdi-check-decagram";
export const FALLBACK = "mdi-book-open-page-variant";

/** Drops lead-ins like "Case review:", "Clinical:" or "9.2" so the real subject decides the drawing. */
const clean = (t: string) => t.replace(/^\s*[\d.]+\s+/, "").replace(/^(case (review|set|study)?|clinical|key (points|highlights)|worked examples?|revision)\s*[:\-\u2013]\s*/i, "");
export const iconFor = (text: string): string | null => { const t = clean(text); return RULES.find((r) => r.re.test(t))?.icon ?? null; };

/** The main drawing of a section: from its title, else from whatever its notes talk about most. */
export function heroIcon(title: string, body = "", topic = ""): string {
  const own = iconFor(title) ?? iconFor(topic);
  if (own) return own;
  let best = FALLBACK, most = 0;
  const text = body.replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/^>.*$/gm, "");
  for (const r of RULES) { const n = text.match(r.all)?.length ?? 0; if (n > most) { most = n; best = r.icon; } }
  return best;
}

export type Tile = { label: string; value: string; icon: string; detail: string };
const GENERIC = /^(more )?(key points?|in short|summary|overview|core idea|introduction|notes?|details?)\b/i;

/** Up to six small drawings, each with a very short label. */
export function tiles(body: string, hero: string): Tile[] {
  const groups = sectionMap(body);
  const named = groups.filter((g) => !GENERIC.test(g.title));
  const raw = named.length >= 3
    ? named.map((g) => ({ label: g.title, note: "", detail: g.items.map((i) => i.label + (i.note ? `: ${i.note}` : "")).join("\n") }))
    : groups.flatMap((g) => g.items.map((i) => ({ ...i, detail: i.note })));
  return raw.slice(0, 6).map((x) => {
    const label = x.label.replace(/^[\divx]+(\.\d+)*[.)]?\s+/i, "");
    return { label, value: x.note.length <= 24 ? x.note : "", detail: x.detail, icon: iconFor(label) ?? iconFor(x.note) ?? TILE_FALLBACK };
  });
}

/** The labelled artwork a section already has, if any. */
export const artOf = (body: string): string | null => /!\[[^\]]*\]\((\/media\/ill-[a-z0-9-]+)/.exec(body)?.[1] ?? null;
