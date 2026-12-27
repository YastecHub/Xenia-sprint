import { OWN_DECKS, OWN_KEY, DEAD_TITLE } from "@/lib/ownSlides";

export type Study = { id: string; title: string; kind?: string; note?: string; curated?: boolean; [k: string]: unknown };

const STOP = new Set("the and for with of to in on a an anatomy upper limb clinical muscles muscle class slides slide textbook notes handwritten lecture basic pages page ellis singh vishram thorax".split(" "));
const stems = (t: string) => new Set((t.toLowerCase().match(/[a-z]{3,}/g) ?? []).filter((w) => !STOP.has(w)).map((w) => w.slice(0, 5)));
const overlap = (a: string, b: string) => { const y = stems(b); let n = 0; for (const w of stems(a)) if (y.has(w)) n++; return n; };
const GENERIC_BOOK = /^vishram singh:/i;

/**
 * Study material for one section. A section whose stored slides carry `curated: true` was matched by hand to its own topic,
 * so nothing is added to it automatically. Otherwise each deck is shown once per lesson, in the section whose title it fits best,
 * and decks that fit no section of the lesson are dropped. Textbook pages are attached only when the topic names this section.
 */
function shape(l: Study[]): Study[] {
  const seen = new Set<string>(); const u = l.filter((y) => { const k = `${y.id}|${y.title}`; if (seen.has(k)) return false; seen.add(k); return true; });
  const own = (y: Study) => y.id.startsWith("own-");
  const cls = u.filter((y) => y.kind !== "textbook" && !own(y)).slice(0, 2);
  const notes = u.filter((y) => y.kind !== "textbook" && own(y)).sort((a, b) => Number(a.id.startsWith("own-auto-")) - Number(b.id.startsWith("own-auto-"))).slice(0, 3);
  const books = u.filter((y) => y.kind === "textbook").slice(0, 2);
  return [...cls, ...notes, ...books];
}
export function studyFor(code: string | undefined, lessonTitle: string, titles: string[], i: number, stored: Study[], blocked: Set<string>): Study[] {
  return shape(studyRaw(code, lessonTitle, titles, i, stored, blocked));
}
function studyRaw(code: string | undefined, lessonTitle: string, titles: string[], i: number, stored: Study[], blocked: Set<string>): Study[] {
  const keep = stored.filter((y) => !blocked.has(y.id) && !DEAD_TITLE.test(y.title) && !GENERIC_BOOK.test(y.title) && !(y.kind === "textbook" && y.x && !y.r && !y.s));
  if (stored.some((y) => y.curated)) return keep;
  const decks = OWN_DECKS.filter((o) => o.module === code && OWN_KEY[o.topic]?.test(lessonTitle));
  const title = titles[i];
  // A deck or textbook topic that names no section is spread over the lesson's sections in turn, so one section is not left carrying them all.
  const spread = () => { let k = 0; return (re: RegExp) => { if (!re.test(lessonTitle) || titles.some((t) => re.test(t))) return false; return i === Math.min(k++, titles.length - 1); }; };
  const orphan = spread();
  const text = (y: Study) => `${y.title} ${y.note ?? ""}`;
  const best = (y: Study) => { let b = 0, bs = 0; titles.forEach((t, k) => { const sc = overlap(text(y), t); if (sc > bs) { bs = sc; b = k; } }); return { b, bs }; };
  const mine = decks.filter((o) => { const re = OWN_KEY[o.topic]; return re.test(title) || orphan(re); }).map((o) => ({ id: o.id, title: o.title, kind: "slides", note: `Handwritten notes: ${o.sub}` }))
    .filter((y) => { const { b, bs } = best(y); return bs === 0 ? i === 0 : b === i; });
  const here = keep.filter((y) => y.kind !== "textbook" && !mine.some((m) => m.id === y.id)).filter((y) => { if (y.s === true) return true; const { b, bs } = best(y); return bs > 0 && b === i; });
  return [...mine, ...here];
}

type Vid = { id: string; title: string; channel?: string };
/**
 * Videos for one lesson, spread over its sections so none is crowded while another has none.
 * The teaching order is never changed: a crowded section only hands its last videos on to the section after it,
 * and an empty section takes the first video of the one after it.
 */
export function spreadVideos<T extends { title: string; videos: Vid[] }>(sections: T[]): T[] {
  const s = sections.length; if (s < 2) return sections;
  const seen = new Set<string>();
  const own = sections.map((x) => x.videos.filter((v) => !seen.has(v.id) && !!seen.add(v.id)));
  const cap = Math.max(2, Math.ceil(seen.size / s));
  for (let k = 0; k < s - 1; k++) if (own[k].length > cap) own[k + 1] = [...own[k].splice(cap), ...own[k + 1]];
  for (let k = 0; k < s - 1; k++) if (!own[k].length && own[k + 1].length > 1) own[k].push(own[k + 1].shift()!);
  return sections.map((x, k) => ({ ...x, videos: own[k] }));
}
