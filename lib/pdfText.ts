/** Reads PDF pages as lines of text and leaves out what repeats on every slide (name, course code, title bar, page number),
 *  so questions are only ever made from the lecture content. */
type Item = { str?: string; hasEOL?: boolean };
type Doc = { numPages?: number; getPage: (n: number) => Promise<{ getTextContent: () => Promise<{ items: unknown[] }> }> };

async function pageLines(doc: Doc, p: number): Promise<string[]> {
  try {
    const tc = await (await doc.getPage(p)).getTextContent();
    const lines: string[] = []; let cur = "";
    for (const x of tc.items as Item[]) { cur += (x.str ?? "") + " "; if (x.hasEOL) { lines.push(cur); cur = ""; } }
    lines.push(cur);
    return lines.map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean);
  } catch { return []; }
}

const key = (l: string) => l.toLowerCase().replace(/\d+/g, "#");
const FOOTER = /^(page\s*)?\d{1,3}(\s*(\/|of)\s*\d{1,3})?$|^.{0,110}\b\d{1,3}\s*\/\s*\d{1,3}$|^.{0,60}\b[A-Z]{3}\s?\d{3}\b.{0,60}·|©|www\.|https?:\/\//i;

function joinLines(lines: string[]) {
  let out = "";
  for (const l of lines) {
    if (!out) { out = l; continue; }
    const carriesOn = /^[a-z(,;]/.test(l) || /(,|-|\b(a|an|the|of|and|or|to|in|by|with|for))$/i.test(out);
    const last = out.slice(out.lastIndexOf("\n") + 1);
    out += carriesOn || (!/[.!?:]$/.test(out) && last.length >= 45) ? ` ${l}` : `\n${l}`;
  }
  return out;
}

/** Text of the chosen pages. Other pages are sampled only to spot the running header and footer. */
export async function pdfText(doc: Doc, list: number[], all: number[], onPage?: (p: number, i: number) => void): Promise<string> {
  const read = new Map<number, string[]>();
  for (let i = 0; i < list.length; i++) { onPage?.(list[i], i); read.set(list[i], await pageLines(doc, list[i])); }
  const sample = [...read.values()];
  const step = Math.max(1, Math.floor(all.length / 8));
  for (let i = 0; i < all.length && sample.length < Math.max(8, list.length); i += step) if (!read.has(all[i])) sample.push(await pageLines(doc, all[i]));
  const seen = new Map<string, number>();
  for (const lines of sample) for (const k of new Set(lines.map(key))) seen.set(k, (seen.get(k) ?? 0) + 1);
  const limit = Math.max(3, Math.ceil(sample.length * 0.35));
  return list.map((p) => joinLines((read.get(p) ?? []).filter((l) => !FOOTER.test(l) && !(l.length < 120 && (seen.get(key(l)) ?? 0) >= limit)))).join("\n").trim();
}
