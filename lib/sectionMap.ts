// Turns a section's own notes into the data for its picture: colour-coded branches with labelled parts.
// Nothing is invented: every label and description comes from the notes.
export type MapItem = { label: string; note: string };
export type MapGroup = { title: string; ordered: boolean; items: MapItem[]; more: number };

const plain = (s: string) => s.replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*`]+/g, "").replace(/\s+/g, " ").trim();
export const clip = (s: string, n: number) => (s.length <= n ? s : s.slice(0, n).replace(/[\s,;:(]+\S*$/, "") + "…");

function item(raw: string): MapItem {
  const t = raw.trim();
  const bold = /^\*\*(.+?)\*\*\s*[:\-–]?\s*(.*)$/.exec(t);
  if (bold && plain(bold[1]).length <= 70) {
    // "**Guyon's canal**, also called ..." is a sentence, so keep it whole instead of starting a note with a comma.
    const rest = t.replace(/^\*\*(.+?)\*\*/, ""); // raw text right after the bold part
    const sentence = /^\s*[,;]/.test(rest) || /^ [a-z]/.test(rest);
    return { label: plain(bold[1]).replace(/[:.]$/, ""), note: sentence ? plain(t) : plain(bold[2]) };
  }
  const p = plain(t);
  const colon = p.indexOf(": ");
  if (colon > 1 && colon <= 60) return { label: p.slice(0, colon), note: p.slice(colon + 2) };
  if (p.length <= 46) return { label: p.replace(/\.$/, ""), note: "" };
  // Long sentence: name it by its first bold words, else by its opening clause.
  const key = /\*\*(.+?)\*\*/.exec(t);
  if (key && plain(key[1]).length <= 60) return { label: plain(key[1]).replace(/[:.]$/, ""), note: p };
  // Name it by its opening clause (up to a comma, bracket or "also"), never a cut-off sentence.
  const clause = p.split(/[,;:(\u2013\u2014]| also | which | that | and /)[0].trim();
  const label = clause.length >= 8 && clause.length <= 46 ? clause : p.split(" ").slice(0, 5).join(" ");
  return { label: label.replace(/[.,;:]$/, ""), note: p };
}

const cells = (l: string) => l.replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());

export function sectionMap(body: string, maxGroups = 4, maxItems = 6): MapGroup[] {
  type G = { title: string; ordered: boolean; items: MapItem[]; prose: string[] };
  const groups: G[] = [];
  let g: G = { title: "In short", ordered: false, items: [], prose: [] };
  const push = () => { if (g.items.length || g.prose.length) groups.push(g); };
  const lines = body.replace(/\r/g, "").split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i], t = line.trim();
    if (!t || t.startsWith(">") || t.startsWith("![") || /^(-{3,}|\*{3,})$/.test(t)) continue;
    const h = /^#{1,4}\s+(.*)$/.exec(t);
    if (h) { push(); g = { title: plain(h[1]), ordered: false, items: [], prose: [] }; continue; }
    if (t.startsWith("|") && i + 1 < lines.length && /^\|?\s*:?-{2,}/.test(lines[i + 1].trim())) {
      const head = cells(t); i += 2;
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        const c = cells(lines[i].trim()); i++;
        if (c[0]) g.items.push({ label: plain(c[0]), note: c.slice(1).map((v, k) => (v ? `${plain(head[k + 1] ?? "")}: ${plain(v)}` : "")).filter(Boolean).join("; ") });
      }
      i--; continue;
    }
    const b = /^(\s*)([-*•]|\d+[.)])\s+(.*)$/.exec(line);
    if (b) {
      if (b[1].length >= 2 && g.items.length) continue; // sub-points stay in the notes
      if (/^\d/.test(b[2])) g.ordered = true;
      g.items.push(item(b[3])); continue;
    }
    g.prose.push(t);
  }
  push();
  // Branches written as paragraphs: one part per sentence.
  for (const x of groups) if (!x.items.length) x.items = x.prose.join(" ").split(/(?<=[.!?])\s+(?=[A-Z*])/).filter((s) => plain(s).length > 12).slice(0, maxItems).map(item);
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  const all = groups.filter((x) => x.items.length);
  // Never more than four: neighbouring headings share a row, and each later heading is listed inside it.
  const n = Math.min(maxGroups, all.length), out: MapGroup[] = [];
  for (let k = 0, at = 0; k < n; k++) {
    const size = Math.floor(all.length / n) + (k >= n - (all.length % n) ? 1 : 0);
    const [head, ...rest] = all.slice(at, at + size); at += size;
    const keep = Math.max(2, maxItems - rest.length);
    const items = head.items.slice(0, keep).map((y) => ({ label: cap(y.label), note: y.note }));
    for (const r of rest) items.push({ label: cap(r.title), note: r.items.slice(0, 4).map((y) => cap(y.label)).join("; ") });
    out.push({ title: head.title, ordered: head.ordered && !rest.length, items, more: Math.max(0, head.items.length - keep) });
  }
  return out;
}

/** Splits off the opening lines (build-up note and artwork) so the picture can sit under them. */
export function splitLead(body: string): [string, string] {
  const lines = body.replace(/\r/g, "").split("\n");
  let i = 0;
  while (i < lines.length && (!lines[i].trim() || /^(>\s*\*\*Build up|!\[)/.test(lines[i].trim()))) i++;
  return [lines.slice(0, i).join("\n").trim(), lines.slice(i).join("\n")];
}

/** Separates the artwork lines from the rest of the opening, so pictures can be shown before any words. */
export function splitArt(lead: string): [string, string] {
  const lines = lead.split("\n");
  return [lines.filter((l) => l.trim().startsWith("![")).join("\n\n"), lines.filter((l) => !l.trim().startsWith("![")).join("\n").trim()];
}
