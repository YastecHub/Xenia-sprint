/** The schools and levels report: one set of totals for the admin page and for the PDF. */
export type Joined = { name: string | null; school: string | null; level: string; joined: string };
export const NONE = "School not given";
export const LASU = "Lagos State University (LASU)";

// LASUCOM is LASU's college of medicine, so both count as LASU.
export const cleanSchool = (s: string | null) => {
  const t = (s ?? "").trim().replace(/\s+/g, " ");
  if (!t) return NONE;
  return /lasucom|lagos state.*college of medicine/i.test(t) ? LASU : t;
};

export function buildReport(people: Joined[], order: string[]) {
  const levels = [...new Set([...order, ...people.map((p) => p.level)])].filter((l) => people.some((p) => p.level === l));
  const schools = new Map<string, Joined[]>();
  for (const p of people) { const k = cleanSchool(p.school); const rows = schools.get(k); if (rows) rows.push(p); else schools.set(k, [p]); }
  const list = [...schools].sort(([a, x], [b, y]) => Number(a === NONE) - Number(b === NONE) || y.length - x.length || a.localeCompare(b));
  const count = (rows: Joined[], level: string) => rows.filter((p) => p.level === level).length;
  return { levels, list, named: list.filter(([s]) => s !== NONE).length, count, total: people.length, people };
}
