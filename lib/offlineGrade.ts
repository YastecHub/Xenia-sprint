// Ports of the server's text helpers (_nz, _nzs, _words, _near_answer) so offline answers are marked the same way.
export const nz = (t: string) => (t ?? "").toLowerCase().replace(/\b(the|a|an)\b/g, "").replace(/[^a-z0-9]/g, "");
export const nzs = (t: string) => nz((t ?? "").toLowerCase().replace(/\b(nerve|artery|vein|muscle|ligament|bone|joint|fossa|canal|region|plane|axis|movement)\b/g, ""));
const STOP = new Set(["the", "an", "of", "and", "in", "to", "is", "are"]);
const words = (t: string) => (t ?? "").toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 2 && !STOP.has(w));
const like = (a: string, w: string) => a === w || (a.length >= 6 && w.length >= 6 && a.slice(0, 6) === w.slice(0, 6));
export function nearAnswer(k: string, r: string): boolean {
  const kw = words(k), rw = words(r);
  if (!rw.length || !kw.length) return false;
  for (const w of rw) if (!kw.some((a) => like(a, w))) return false;
  const hit = kw.filter((a) => rw.some((b) => like(a, b))).length;
  if (kw.length === 1) return hit === 1;
  const main = kw.reduce((m, a) => (a.length > m.length ? a : m), "");
  if (kw.length <= 3 && main.length >= 5 && rw.some((b) => like(main, b))) return true;
  return hit / kw.length >= 0.6;
}

/** Keyword marking: every word of the key is present, a few extra words are fine, a negation fails. */
export function hasKeywords(k: string, r: string): boolean {
  const kw = words(k), rw = words(r);
  if (!kw.length || !rw.length) return false;
  if (/\b(not|no|never|non|without|cannot)\b|n't/i.test(r)) return false;
  if (!kw.every((a) => rw.some((b) => like(a, b)))) return false;
  return rw.filter((b) => !kw.some((a) => like(a, b))).length <= 3;
}

const UNITS = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
const TENS = ["twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const SPECIAL = ["zero", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
/** Number words become digits, so "seven" and "7" are the same answer. */
export function numNorm(t: string): string {
  let s = (t ?? "").toLowerCase();
  TENS.forEach((tn, i) => UNITS.forEach((u, j) => { s = s.replace(new RegExp(`\\b${tn}[ -]${u}\\b`, "g"), String((i + 2) * 10 + j + 1)); }));
  TENS.forEach((tn, i) => { s = s.replace(new RegExp(`\\b${tn}\\b`, "g"), String((i + 2) * 10)); });
  SPECIAL.forEach((w, i) => { s = s.replace(new RegExp(`\\b${w}\\b`, "g"), String(i === 0 ? 0 : i + 9)); });
  UNITS.forEach((w, i) => { s = s.replace(new RegExp(`\\b${w}\\b`, "g"), String(i + 1)); });
  return s;
}

const stem = (w: string) => {
  const s = /^.{3,}ing$/.test(w) ? w.slice(0, -3) : /^.{3,}ed$/.test(w) ? w.slice(0, -2) : /^.{3,}[^siu]s$/.test(w) ? w.slice(0, -1) : w;
  return s.length >= 4 && s.endsWith("e") ? s.slice(0, -1) : s;
};
// Real terms one letter apart from another: never treated as a typo of each other.
const REAL = new Set(["thymine", "thiamine", "estrogen", "oestrogen", "mucous", "mucus"]);
const oneDropped = (a: string, b: string) => {
  const [s, l] = a.length < b.length ? [a, b] : [b, a];
  return l.length - s.length === 1 && [...l].some((_, i) => l.slice(0, i) + l.slice(i + 1) === s);
};
/** Offline copy of the server's _loosen, stricter on typos (a single missing or extra letter): word forms become the key's own words. */
export function loosen(k: string, r: string): string {
  const kw = (k ?? "").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  return (r ?? "").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).map((w) => {
    if (kw.includes(w)) return w;
    const same = kw.find((a) => stem(a) === stem(w));
    if (same) return same;
    if (w.length < 6 || REAL.has(w)) return w;
    const near = kw.filter((a) => a[0] === w[0] && (oneDropped(a, w) || oneDropped(stem(a), stem(w))));
    return near.length === 1 ? near[0] : w;
  }).join(" ");
}
