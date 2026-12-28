// Turns a few key terms in a section's notes into links to the section that teaches them.
// A term is only linked when its home is in a different lesson, once per section, and never more than MAX per section.
export type Gloss = { term: string; section_id: string; lesson_id: string; family: string };
const MAX = 3;
let cache: { at: number; rows: Gloss[] } | null = null;

export async function loadGlossary(sb: { from: (t: string) => unknown }): Promise<Gloss[]> {
  if (cache && Date.now() - cache.at < 30 * 60_000) return cache.rows;
  const q = sb.from("glossary") as { select: (c: string) => { limit: (n: number) => Promise<{ data: Gloss[] | null }> } };
  const { data } = await q.select("term,section_id,lesson_id,family").limit(5000);
  cache = { at: Date.now(), rows: data ?? [] };
  return cache.rows;
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Build a linker for one lesson: terms of the same subject family whose home is another lesson. */
export function linker(rows: Gloss[], family: string, lessonId: string) {
  const mine = rows.filter((r) => r.family === family && r.lesson_id !== lessonId);
  if (!mine.length) return (b: string) => b;
  const by = new Map(mine.map((r) => [r.term, r.section_id]));
  const re = new RegExp(`(?<![\\w-])(${[...by.keys()].sort((a, b) => b.length - a.length).map(esc).join("|")})(?:s|es)?(?![\\w-])`, "gi");
  const seen = new Set<string>(); // a term is linked once per lesson, not in every section
  return (body: string): string => {
    let n = 0;
    return body.split("\n").map((line) => {
      const t = line.trim();
      if (n >= MAX || !t || /^(#{1,6}\s|>|!\[|\||-{3,}$|\*{3,}$)/.test(t)) return line;
      return line.replace(re, (m, term: string) => {
        const key = term.toLowerCase();
        if (n >= MAX || seen.has(key)) return m;
        seen.add(key); n++;
        return `[${m}](#t:${by.get(key)})`;
      });
    }).join("\n");
  };
}
