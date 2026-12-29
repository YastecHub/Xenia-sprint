import { PDFDocument, rgb, degrees, type PDFFont, type PDFImage, type PDFPage, type RGB } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { lessonJpeg, readPrivate } from "@/lib/assets";

/** Hand-written style notes on tall pages with large writing, built from a section's text and flashcards. */
export type HandData = { module: string; lesson: string; title: string; body: string; summary: string; cards: { front: string; back: string }[]; hero?: string; pictures?: { name: string; caption: string }[] };

const MAP: Record<string, string> = { "\u222b": "integral ", "\u221a": "sqrt", "\u03b8": "theta", "\u03bb": "lambda", "\u03c1": "rho", "\u03c6": "phi", "\u03a6": "Phi", "\u03b5": "epsilon", "\u03b7": "eta", "\u03bd": "nu", "\u03a9": "ohm", "\u03a3": "sum ", "\u2211": "sum ", "\u221e": "infinity", "\u2260": "!=", "\u221d": "proportional to ", "\u2202": "d", "\u2261": "=", "\u2208": " in ", "\u222a": " union ", "\u2229": " intersect ", "\u2282": " subset of ", "\u2205": "empty set", "\u21d2": "=>", "\u2074": "^4", "\u2075": "^5", "\u2076": "^6", "\u2077": "^7", "\u2078": "^8", "\u2079": "^9", "\u2070": "^0", "\u207f": "^n", "\u2087": "7", "\u2088": "8", "\u2089": "9", "\u2192": "->", "\u2190": "<-", "\u2194": "<->", "\u21cc": "<->", "\u2191": "up ", "\u2193": "down ", "\u03bc": "µ", "\u03b1": "alpha", "\u03b2": "beta", "\u03b3": "gamma", "\u03b4": "delta", "\u0394": "Delta", "\u2265": ">=", "\u2264": "<=", "\u2212": "-", "\u2248": "about ", "\u03ba": "kappa", "\u03c9": "omega", "\u03c4": "tau", "\u03c3": "sigma", "\u03c0": "pi", "\u2080": "0", "\u2081": "1", "\u2082": "2", "\u2083": "3", "\u2084": "4", "\u2085": "5", "\u2086": "6", "\u207a": "+", "\u207b": "-" };
const clean = (s: string) => (s || "").replace(/[^\x20-\x7e\xa0-\xff\u2013\u2014\u2018\u2019\u201c\u201d\u2022\u2026]/g, (c) => MAP[c] ?? "").replace(/\*\*|__|`/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\s+/g, " ").trim();
// Only an ordinary opening word is capitalised, so formulas such as "uv", "ln|x|" or "x^2" keep their letters.
const MATHS = /^(sin|cos|tan|sec|cot|csc|log|exp|arcsin|arccos|arctan|sinh|cosh|tanh|lim)\b/;
const cap = (s: string) => (/^[a-z]{3,}(?=[\s,.;:]|$)/.test(s) && !MATHS.test(s) ? s[0].toUpperCase() + s.slice(1) : s);
const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "");

type Item = { t: string; d: string };
function parse(body: string) {
  const intro: string[] = []; const groups: { h: string; items: Item[]; text: string[] }[] = [];
  for (const raw of (body || "").replace(/\r/g, "").split("\n")) {
    const l = raw.trim().replace(/^>\s*/, ""); if (!l || l.startsWith("![")) continue; // figures are drawn as pictures
    if (l.startsWith("#")) { groups.push({ h: clean(l.replace(/^#+\s*/, "")), items: [], text: [] }); continue; }
    const g = groups[groups.length - 1];
    const b = l.match(/^(?:[-*•]|\d+[.)])\s+(.*)$/);
    if (b) {
      const kv = b[1].match(/^\*\*(.+?)\*\*\s*[:\u2013-]?\s*(.+)$/) ?? b[1].match(/^([^:]{2,60}):\s+(.+)$/);
      const item = kv ? { t: clean(kv[1]).replace(/:$/, ""), d: cap(clean(kv[2])) } : { t: "", d: cap(clean(b[1])) };
      if (g) g.items.push(item); else groups.push({ h: "Key points", items: [item], text: [] });
    } else if (!l.startsWith("|")) (g ? g.text : intro).push(clean(l));
  }
  return { intro, groups };
}

/** Flashcards that add something the body does not already say. */
function extras(cards: HandData["cards"], items: Item[]) {
  const said = new Set(items.flatMap((i) => [key(i.t), key(i.d)]).filter(Boolean));
  const seen = new Set<string>(); const out: { q: string; a: string }[] = [];
  for (const c of cards) {
    const q = clean(c.front), a = cap(clean(c.back));
    if (!q || !a || /^(name this|what goes with|which term)/i.test(q) || /goes with:/i.test(q)) continue;
    if (said.has(key(a)) || said.has(key(q)) || seen.has(key(q)) || seen.has(key(a))) continue;
    seen.add(key(q)); seen.add(key(a)); out.push({ q, a });
  }
  return out.slice(0, 40);
}

/** A short clue that still reads as a whole thought. */
const brief = (s: string) => { const first = s.split(/[;.](?=\s|$)/)[0]; if (first.length <= 70) return first; const part = first.split(",")[0]; return part.length >= 25 && part.length <= 80 ? part : first.slice(0, 68).replace(/\s+\S*$/, "") + "..."; };

const W = 480, H = 800, M = 30, TOP = H - 44, BOTTOM = 58, IN = W - M * 2;
const PAPER = rgb(1, 0.992, 0.958), INK = rgb(0.11, 0.11, 0.13), GREY = rgb(0.45, 0.45, 0.48), BLUE = rgb(0.13, 0.33, 0.8), GOLD = rgb(1, 0.85, 0.3), LINE = rgb(0.85, 0.89, 0.96), RED = rgb(0.96, 0.76, 0.76);
const TINT: RGB[] = [rgb(0.9, 0.97, 0.91), rgb(0.93, 0.92, 0.99), rgb(1, 0.93, 0.87), rgb(1, 0.96, 0.78)];

function wrap(t: string, f: PDFFont, size: number, w: number) {
  const out: string[] = []; let cur = "";
  for (let word of t.split(" ")) {
    while (f.widthOfTextAtSize(word, size) > w) { let n = word.length - 1; while (n > 1 && f.widthOfTextAtSize(word.slice(0, n), size) > w) n--; if (cur) { out.push(cur); cur = ""; } out.push(word.slice(0, n)); word = word.slice(n); }
    const next = cur ? `${cur} ${word}` : word;
    if (f.widthOfTextAtSize(next, size) > w && cur) { out.push(cur); cur = word; } else cur = next;
  }
  if (cur) out.push(cur); return out;
}

const asset = (n: string) => readPrivate(`fonts/${n}`);

/** An app picture as a JPEG the PDF can hold; null if it is missing. */
async function picture(doc: PDFDocument, name: string) {
  if (!/^[a-z0-9-]{1,80}$/.test(name)) return null;
  try {
    return await doc.embedJpg(await lessonJpeg(name));
  } catch { return null; }
}

export async function handPdf(d: HandData): Promise<Uint8Array> {
  const doc = await PDFDocument.create(); doc.registerFontkit(fontkit);
  const [hand, head, bee] = await Promise.all([asset("hand.ttf"), asset("head.ttf"), asset("bee.png")]);
  // Joined letter shapes come out with wrong spacing in pdf-lib, so they are switched off.
  const plain = { features: { liga: false, calt: false, clig: false, dlig: false, kern: false }, subset: false };
  const body = await doc.embedFont(hand, plain), title = await doc.embedFont(head, plain), img = await doc.embedPng(bee);
  const module_ = clean(d.module), lesson = clean(d.lesson), name = clean(d.title);
  const { intro, groups } = parse(d.body);
  // Text that opens under a heading ("Introduction") still serves as the opening idea; it is taken out of that group so it is not said twice.
  if (!intro.length && groups[0]?.text.length) intro.push(groups[0].text.shift() as string);
  // A long opening would not fit one box on one page: only its first lines are boxed, the rest follows as text.
  const long = intro.join(" ").length > 600;
  const first = (long ? intro[0].slice(0, 600) : intro.join(" ")) || clean(d.summary) || `Key points on ${name}.`;
  const rest = long ? [intro[0].slice(600), ...intro.slice(1)].filter(Boolean) : [];
  const items = groups.flatMap((g) => g.items);
  const more = extras(d.cards, items);
  let page!: PDFPage; let y = 0;

  const sheet = () => {
    page = doc.addPage([W, H]);
    page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: PAPER });
    for (let ly = 50; ly < H - 20; ly += 30) page.drawLine({ start: { x: 0, y: ly }, end: { x: W, y: ly }, thickness: 0.6, color: LINE });
    page.drawLine({ start: { x: 18, y: 0 }, end: { x: 18, y: H }, thickness: 0.8, color: RED });
    page.drawText("Kennis", { x: 80, y: 290, size: 150, font: title, color: BLUE, opacity: 0.045, rotate: degrees(20) });
    y = TOP;
  };
  const room = (h: number) => { if (y - h < BOTTOM) sheet(); };
  const lines = (ls: string[], x: number, size: number, f: PDFFont, color: RGB, lead: number) => { for (const l of ls) { page.drawText(l, { x, y: y - size * 0.82, size, font: f, color }); y -= lead; } };
  const heading = (t: string) => {
    const ls = wrap(t, title, 34, IN - 8); room(ls.length * 38 + 120);
    y -= 8;
    for (const l of ls) { page.drawRectangle({ x: M - 4, y: y - 33, width: title.widthOfTextAtSize(l, 34) + 10, height: 13, color: GOLD, opacity: 0.7 }); lines([l], M, 34, title, BLUE, 38); }
    y -= 10;
  };
  const para = (t: string, size = 22) => { for (const l of wrap(t, body, size, IN)) { room(size + 8); lines([l], M, size, body, INK, size + 8); } y -= 10; };
  const box = (label: string, text: string, tint: RGB, size = 21) => {
    const lab = label ? wrap(label, title, 26, IN - 28) : [], txt = wrap(text, body, size, IN - 28);
    const h = lab.length * 29 + txt.length * (size + 6) + 22; room(Math.min(h, TOP - BOTTOM));
    page.drawRectangle({ x: M - 4, y: y - h, width: IN + 8, height: h, color: tint });
    y -= 10; lines(lab, M + 10, 26, title, BLUE, 29); lines(txt, M + 10, size, body, INK, size + 6); y -= 24;
  };
  const point = (n: number, t: string, text: string) => {
    const lab = t ? wrap(t, title, 26, IN - 34) : [], txt = wrap(text, body, 21, IN - 34);
    room(lab.length * 29 + txt.length * 27 + 10);
    page.drawCircle({ x: M + 10, y: y - 14, size: 12, color: GOLD });
    const num = String(n); page.drawText(num, { x: M + 10 - body.widthOfTextAtSize(num, 15) / 2, y: y - 19, size: 15, font: body, color: INK });
    lines(lab, M + 32, 26, title, BLUE, 29); lines(txt, M + 32, 21, body, INK, 27); y -= 14;
  };

  const hero = d.hero ? await picture(doc, d.hero) : null;
  /** A picture at full width (or as tall as allowed), with its name under it. */
  const figure = (pic: PDFImage, caption: string, max = 330) => {
    const s = Math.min(IN / pic.width, max / pic.height), w = pic.width * s, h = pic.height * s;
    const cap_ = caption ? wrap(clean(caption), title, 24, IN) : [];
    room(h + cap_.length * 27 + 18);
    page.drawRectangle({ x: M + (IN - w) / 2 - 5, y: y - h - 5, width: w + 10, height: h + 10, color: rgb(1, 1, 1), borderColor: GOLD, borderWidth: 2 });
    page.drawImage(pic, { x: M + (IN - w) / 2, y: y - h, width: w, height: h }); y -= h + 12;
    lines(cap_, M, 24, title, BLUE, 27); y -= 12;
  };
  /** The topic in the middle of its ideas: a picture of how the terms hang together. */
  const map = (terms_: Item[]) => {
    heading("The whole topic in one look");
    const top = wrap(name, title, 26, IN - 60), th = top.length * 29 + 18;
    room(th + 90);
    page.drawRectangle({ x: M + 20, y: y - th, width: IN - 40, height: th, color: GOLD });
    y -= 8; for (const l of top) lines([l], W / 2 - title.widthOfTextAtSize(l, 26) / 2, 26, title, INK, 29);
    y -= 10;
    terms_.forEach((it, i) => {
      const t = wrap(it.t, title, 25, IN - 74), clue = wrap(brief(it.d), body, 18, IN - 74);
      const h = t.length * 27 + clue.length * 22 + 16;
      if (y - h - 14 < BOTTOM) sheet();
      const spine = M + 14, mid = y - 14 - h / 2;
      page.drawLine({ start: { x: spine, y: y + 4 }, end: { x: spine, y: mid }, thickness: 3, color: GOLD });
      page.drawLine({ start: { x: spine, y: mid }, end: { x: M + 42, y: mid }, thickness: 3, color: GOLD });
      page.drawCircle({ x: spine, y: mid, size: 6, color: BLUE });
      y -= 14;
      page.drawRectangle({ x: M + 42, y: y - h, width: IN - 42, height: h, color: TINT[i % 4] });
      y -= 6; lines(t, M + 54, 25, title, BLUE, 27); lines(clue, M + 54, 18, body, INK, 22); y -= 10;
    });
    y -= 16;
  };
  const pics: { pic: PDFImage; caption: string; max: number }[] = [];
  for (const x of d.pictures ?? []) { const pic = await picture(doc, x.name); if (pic) pics.push({ pic, caption: x.caption, max: x.name.startsWith("nf-") ? 620 : 290 }); } // drawn structures and diagrams need the room to stay readable

  // Cover
  sheet();
  page.drawImage(img, { x: W - M - 130, y: H - 190, width: 130, height: (130 * img.height) / img.width });
  y = H - 60; lines(wrap(module_, title, 30, IN - 150), M, 30, title, BLUE, 34); lines(wrap(lesson, body, 19, IN - 150), M, 19, body, GREY, 24);
  y = Math.min(y - 40, H - 220);
  for (const l of wrap(name, title, 46, IN)) { page.drawRectangle({ x: M - 4, y: y - 45, width: title.widthOfTextAtSize(l, 46) + 10, height: 17, color: GOLD, opacity: 0.7 }); lines([l], M, 46, title, INK, 50); }
  y -= 18; if (hero) figure(hero, "", 210);
  box("The big idea", first, TINT[3], 22);
  // The topic map is built from the section's defined terms, or from the words set in bold when the text is written as prose.
  let terms = items.filter((x) => x.t && x.t.length >= 5).slice(0, 6);
  if (true) {
    const flat = clean(d.body.replace(/!\[[^\]]*\]\([^)]*\)/g, " ").replace(/^#+.*$/gm, " ").replace(/^\s*\d+[.)]\s.*$/gm, " ")).replace(/\*\*/g, "");
    const sentences = flat.split(/(?<=[.!?])\s+/);
    const seenT = new Set<string>(); const out: Item[] = [];
    for (const m of d.body.matchAll(/\*\*([^*\n]{2,38})\*\*/g)) {
      const t = clean(m[1]).replace(/[:.]$/, ""); const k = key(t); if (!t || seenT.has(k)) continue;
      const usable = sentences.filter((x) => key(x).includes(k) && x.length > t.length + 24 && !first.includes(x.slice(0, 40)));
      const lc = t.toLowerCase(); const sent = usable.find((x) => new RegExp(`${lc.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s+(is|are|means|has|forms|of)\\b`, "i").test(x)) ?? usable[0];
      if (sent) { seenT.add(k); out.push({ t: cap(t), d: cap(sent.replace(/^(and|but|so|then)\s+/i, "")) }); }
      if (out.length >= 6) break;
    }
    if (out.length >= 3 || terms.length < 3) terms = out.length >= 3 ? out : terms;
  }
  if (terms.length >= 3) { sheet(); map(terms); sheet(); } else { y -= 14; }
  // Pictures sit between the notes, not in a block of their own.
  const queue = pics.slice();
  const show = () => { const x = queue.shift(); if (x) figure(x.pic, x.caption, x.max); };
  show();
  rest.forEach((t) => para(t));
  let n = 0;
  groups.forEach((g, gi) => {
    n = 0;
    heading(gi === 0 && /key points/i.test(g.h) ? "Get these first" : /more key points/i.test(g.h) ? "Go a step deeper" : g.h);
    g.text.forEach((t, k) => { para(t); if (k % 4 === 3) show(); });
    g.items.forEach((i, k) => { if (gi === 0 && i.t) box(i.t, i.d, TINT[k % 4]); else point(++n, i.t, i.d); if (k % 4 === 3) show(); });
    const c = g.items.filter((i) => i.t && i.t.length >= 6);
    if (c.length > 2) box("Stop and think", `Cover the page. Can you explain "${c[c.length - 1].t}" to a friend in one breath?`, TINT[3]);
    show();
  });
  while (queue.length) show();

  if (more.length) {
    heading("Ask yourself");
    para("Read the question, answer it aloud, then read on to check.", 19);
    more.forEach((m, i) => box(m.q, m.a, TINT[i % 4]));
  }

  const recall = items.filter((i) => i.t).slice(0, 10);
  if (recall.length >= 3) {
    sheet(); heading("Cover and recall"); para("Name each one. The answers are on the next page.", 19);
    recall.forEach((r, i) => point(i + 1, "", r.d));
    sheet(); heading("Answers");
    recall.forEach((r, i) => point(i + 1, "", r.t));
    box("Score yourself", `${recall.length} out of ${recall.length} means you are ready for the quiz. Anything less, go back to the ones you missed.`, TINT[0]);
  }

  const all = doc.getPages();
  all.forEach((p, i) => {
    const t = `${i + 1} / ${all.length}`;
    p.drawText(t, { x: W / 2 - body.widthOfTextAtSize(t, 14) / 2, y: 22, size: 14, font: body, color: GREY });
    p.drawText("Kennis", { x: W - M - title.widthOfTextAtSize("Kennis", 22), y: 20, size: 22, font: title, color: BLUE });
  });
  return doc.save();
}
