import { PDFDocument, rgb, degrees, type PDFFont, type PDFImage, type PDFPage, type RGB } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { lessonJpeg, readPrivate } from "@/lib/assets";

/** Study notes as clean tall slides in the app's own font, with characters between the parts, built from a section's text and flashcards. */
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
const PAPER = rgb(1, 1, 1), INK = rgb(0.09, 0.09, 0.11), GREY = rgb(0.45, 0.45, 0.48), BLUE = rgb(0.07, 0.48, 0.72), GOLD = rgb(1, 0.8, 0.12);
const TINT: RGB[] = [rgb(0.93, 0.98, 0.9), rgb(0.96, 0.93, 1), rgb(1, 0.94, 0.92), rgb(1, 0.97, 0.84), rgb(0.91, 0.97, 1)];
const TIPS = ["Pause. Say the last part back in your own words.", "Picture it before you move on. A picture stays longer than a sentence.", "Teach this to a friend in one minute. Gaps show up fast.", "Which part would an examiner ask? Mark it in your head.", "Good work. Breathe, then carry on to the next part."];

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
  const [hand, head, ...faces] = await Promise.all([asset("nunito-body.ttf"), asset("nunito-head.ttf"), ...[0, 1, 2, 3, 4, 5].map((i) => asset(`m${i}.jpg`))]);
  // Joined letter shapes come out with wrong spacing in pdf-lib, so they are switched off.
  const plain = { features: { liga: false, calt: false, clig: false, dlig: false, kern: false }, subset: false };
  const body = await doc.embedFont(hand, plain), title = await doc.embedFont(head, plain), mascots = await Promise.all(faces.map((f) => doc.embedJpg(f)));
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
    page.drawText("Kennis", { x: 70, y: 290, size: 120, font: title, color: INK, opacity: 0.035, rotate: degrees(28) });
    y = TOP;
  };
  const room = (h: number) => { if (y - h < BOTTOM) sheet(); };
  /** A rounded card whose top left corner is (x, top). */
  const card = (x: number, top: number, w: number, h: number, color: RGB, r = 16) => page.drawSvgPath(`M ${r} 0 H ${w - r} Q ${w} 0 ${w} ${r} V ${h - r} Q ${w} ${h} ${w - r} ${h} H ${r} Q 0 ${h} 0 ${h - r} V ${r} Q 0 0 ${r} 0 Z`, { x, y: top, color, borderWidth: 0 });
  const lines = (ls: string[], x: number, size: number, f: PDFFont, color: RGB, lead: number) => { for (const l of ls) { page.drawText(l, { x, y: y - size * 0.82, size, font: f, color }); y -= lead; } };
  const heading = (t: string) => {
    const ls = wrap(t, title, 25, IN - 8); room(ls.length * 31 + 130);
    y -= 10;
    lines(ls, M, 25, title, INK, 31); card(M, y - 2, 54, 6, GOLD, 3); y -= 20;
  };
  const para = (t: string, size = 16) => { for (const l of wrap(t, body, size, IN)) { room(size + 8); lines([l], M, size, body, INK, size + 8); } y -= 12; };
  const box = (label: string, text: string, tint: RGB, size = 15.5) => {
    const lab = label ? wrap(label, title, 17, IN - 28) : [], txt = wrap(text, body, size, IN - 28);
    const h = lab.length * 23 + txt.length * (size + 7) + 22; room(Math.min(h, TOP - BOTTOM));
    card(M - 4, y, IN + 8, h, tint);
    y -= 11; lines(lab, M + 10, 17, title, BLUE, 23); lines(txt, M + 10, size, body, INK, size + 7); y -= 23;
  };
  const point = (n: number, t: string, text: string) => {
    const lab = t ? wrap(t, title, 17, IN - 34) : [], txt = wrap(text, body, 15.5, IN - 34);
    room(lab.length * 23 + txt.length * 22 + 10);
    page.drawCircle({ x: M + 10, y: y - 11, size: 11, color: GOLD });
    const num = String(n); page.drawText(num, { x: M + 10 - title.widthOfTextAtSize(num, 12) / 2, y: y - 15, size: 12, font: title, color: INK });
    lines(lab, M + 32, 17, title, INK, 23); lines(txt, M + 32, 15.5, body, INK, 22); y -= 14;
  };
  /** A character with a short study tip: every part of the notes ends with one. */
  let turn = 0;
  const buddy = () => {
    const pic = mascots[turn % mascots.length], h = 108, w = (pic.width * h) / pic.height, left = turn % 2 === 0;
    const txt = wrap(TIPS[turn % TIPS.length], body, 14.5, IN - w - 38), bh = txt.length * 20 + 22;
    turn++; room(h + 14);
    page.drawImage(pic, { x: left ? M : W - M - w, y: y - h, width: w, height: h });
    const bx = left ? M + w + 10 : M, top = y - (h - bh) / 2;
    card(bx, top, IN - w - 10, bh, TINT[(turn + 2) % TINT.length]);
    txt.forEach((l, i) => page.drawText(l, { x: bx + 14, y: top - 11 - 14.5 * 0.82 - i * 20, size: 14.5, font: body, color: INK }));
    y -= h + 20;
  };

  const hero = d.hero ? await picture(doc, d.hero) : null;
  /** A picture at full width (or as tall as allowed), with its name under it. */
  const figure = (pic: PDFImage, caption: string, max = 330) => {
    const s = Math.min(IN / pic.width, max / pic.height), w = pic.width * s, h = pic.height * s;
    const cap_ = caption ? wrap(clean(caption), body, 13, IN) : [];
    room(h + cap_.length * 18 + 18);
    page.drawRectangle({ x: M + (IN - w) / 2 - 5, y: y - h - 5, width: w + 10, height: h + 10, color: PAPER });
    page.drawImage(pic, { x: M + (IN - w) / 2, y: y - h, width: w, height: h }); y -= h + 12;
    lines(cap_, M, 13, body, GREY, 18); y -= 12;
  };
  /** The topic in the middle of its ideas: a picture of how the terms hang together. */
  const map = (terms_: Item[]) => {
    heading("The whole topic in one look");
    const top = wrap(name, title, 18, IN - 60), th = top.length * 23 + 18;
    room(th + 90);
    card(M + 20, y, IN - 40, th, GOLD);
    y -= 9; for (const l of top) lines([l], W / 2 - title.widthOfTextAtSize(l, 18) / 2, 18, title, INK, 23);
    y -= 12;
    terms_.forEach((it, i) => {
      const t = wrap(it.t, title, 16.5, IN - 40), clue = wrap(brief(it.d), body, 13.5, IN - 40);
      const h = t.length * 21 + clue.length * 18 + 18;
      if (y - h - 10 < BOTTOM) sheet();
      y -= 8; card(M, y, IN, h, TINT[i % TINT.length]); card(M + 10, y - 10, 5, h - 20, GOLD, 2.5);
      y -= 9; lines(t, M + 26, 16.5, title, INK, 21); lines(clue, M + 26, 13.5, body, INK, 18); y -= 9;
    });
    y -= 20;
  };
  const pics: { pic: PDFImage; caption: string; max: number }[] = [];
  for (const x of d.pictures ?? []) { const pic = await picture(doc, x.name); if (pic) pics.push({ pic, caption: x.caption, max: x.name.startsWith("nf-") ? 620 : 290 }); } // drawn structures and diagrams need the room to stay readable

  // Cover
  sheet();
  { const pic = mascots[0], h = 150, w = (pic.width * h) / pic.height; page.drawImage(pic, { x: W - M - w, y: H - 190, width: w, height: h }); }
  y = H - 60; lines(wrap(module_, title, 17, IN - 160), M, 17, title, BLUE, 23); lines(wrap(lesson, body, 14, IN - 160), M, 14, body, GREY, 19);
  y = Math.min(y - 40, H - 222);
  lines(wrap(name, title, 34, IN), M, 34, title, INK, 40); card(M, y - 4, 70, 7, GOLD, 3.5);
  y -= 30; if (hero) figure(hero, "", 210);
  box("The big idea", first, TINT[3], 16.5);
  // The topic map is built from the section's defined terms, or from the words set in bold when the text is written as prose.
  let terms = items.filter((x) => x.t && x.t.length >= 5).slice(0, 6);
  if (true) {
    const flat = clean(d.body.replace(/!\[[^\]]*\]\([^)]*\)/g, " ").replace(/^#+.*$/gm, " ").replace(/^\s*[-*•]\s+/gm, "").replace(/^\s*\d+[.)]\s.*$/gm, " ")).replace(/\*\*/g, "");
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
    if (gi % 2 === 0 || gi === groups.length - 1) buddy();
  });
  while (queue.length) show();
  if (!turn) buddy();

  if (more.length) {
    heading("Ask yourself");
    para("Read the question, answer it aloud, then read on to check.", 14.5);
    more.forEach((m, i) => box(m.q, m.a, TINT[i % 4]));
  }

  const recall = items.filter((i) => i.t).slice(0, 10);
  if (recall.length >= 3) {
    sheet(); heading("Cover and recall"); para("Name each one. The answers are on the next page.", 14.5);
    recall.forEach((r, i) => point(i + 1, "", r.d));
    sheet(); heading("Answers");
    recall.forEach((r, i) => point(i + 1, "", r.t));
    box("Score yourself", `${recall.length} out of ${recall.length} means you are ready for the quiz. Anything less, go back to the ones you missed.`, TINT[0]);
  }

  const all = doc.getPages();
  all.forEach((p, i) => {
    const t = `${i + 1} / ${all.length}`;
    p.drawText(t, { x: W / 2 - body.widthOfTextAtSize(t, 14) / 2, y: 22, size: 14, font: body, color: GREY });
    p.drawText("Kennis", { x: W - M - title.widthOfTextAtSize("Kennis", 13), y: 22, size: 13, font: title, color: GREY });
  });
  return doc.save();
}
