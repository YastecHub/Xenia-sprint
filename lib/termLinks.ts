// Turns a few key terms in a section's notes into links to the section that teaches them.
// A term is only linked when its home is in a different lesson, once per section, and never more than MAX per section.
export type Gloss = { term: string; section_id: string; lesson_id: string; family: string };
const MAX = 3;
const cache = new Map<string, { at: number; rows: Gloss[] }>();

export async function loadGlossary(sb: { from: (t: string) => unknown }, family: string): Promise<Gloss[]> {
  const hit = cache.get(family);
  if (hit && Date.now() - hit.at < 10 * 60_000) return hit.rows;
  const q = sb.from("glossary") as { select: (c: string) => { eq: (k: string, v: string) => { order: (k: string) => { range: (a: number, b: number) => Promise<{ data: Gloss[] | null }> } } } };
  const rows: Gloss[] = [];
  for (let from = 0; from < 6000; from += 1000) { // the server hands out at most 1,000 rows at a time
    const { data } = await q.select("term,section_id,lesson_id,family").eq("family", family).order("term").range(from, from + 999);
    rows.push(...(data ?? []));
    if ((data?.length ?? 0) < 1000) break;
  }
  cache.set(family, { at: Date.now(), rows });
  return rows;
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Build a linker for one lesson: terms of the same subject family whose home is another lesson. */
export function linker(rows: Gloss[], family: string, lessonId: string) {
  const mine = rows.filter((r) => r.family === family && r.lesson_id !== lessonId);
  if (!mine.length) return (b: string) => b;
  const by = new Map(mine.map((r) => [r.term, r.section_id]));
  const re = new RegExp(`(?<![\\w-])(${[...by.keys()].sort((a, b) => b.length - a.length).map(esc).join("|")})(?:s|es)?(?![\\w-])`, "gi");
  return (body: string): string => {
    const seen = new Set<string>(); let n = 0; // each section links its own first few key words
    return body.split("\n").map((line) => {
      const t = line.trim();
      if (n >= MAX || !t || /^(#{1,6}\s|>|!\[|@\[|\||-{3,}$|\*{3,}$)/.test(t)) return line;
      return line.replace(re, (m, term: string) => {
        const key = term.toLowerCase();
        if (n >= MAX || seen.has(key)) return m;
        seen.add(key); n++;
        return `[${m}](#t:${by.get(key)})`;
      });
    }).join("\n");
  };
}
