import { PDFDocument, rgb, degrees, type PDFFont, type PDFImage, type PDFPage, type RGB } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { lessonJpeg, readPrivate } from "@/lib/assets";
import { iconFor, iconsIn, subjectIcon } from "@/lib/noteIcons";

/** Study notes as clean tall slides in the app's own font, with characters between the parts, built from a section's text and flashcards. */
export type HandData = { module: string; lesson: string; title: string; body: string; summary: string; cards: { front: string; back: string }[]; hero?: string; pictures?: { name: string; caption: string }[] };

const MAP: Record<string, string> = { "\u222b": "integral ", "\u221a": "sqrt", "\u03b8": "theta", "\u03bb": "lambda", "\u03c1": "rho", "\u03c6": "phi", "\u03a6": "Phi", "\u03b5": "epsilon", "\u03b7": "eta", "\u03bd": "nu", "\u03a9": "ohm", "\u03a3": "sum ", "\u2211": "sum ", "\u221e": "infinity", "\u2260": "!=", "\u221d": "proportional to ", "\u2202": "d", "\u2261": "=", "\u2208": " in ", "\u222a": " union ", "\u2229": " intersect ", "\u2282": " subset of ", "\u2205": "empty set", "\u21d2": "=>", "\u2074": "^4", "\u2075": "^5", "\u2076": "^6", "\u2077": "^7", "\u2078": "^8", "\u2079": "^9", "\u2070": "^0", "\u207f": "^n", "\u2087": "7", "\u2088": "8", "\u2089": "9", "\u2192": "->", "\u2190": "<-", "\u2194": "<->", "\u21cc": "<->", "\u2191": "up ", "\u2193": "down ", "\u03bc": "µ", "\u03b1": "alpha", "\u03b2": "beta", "\u03b3": "gamma", "\u03b4": "delta", "\u0394": "Delta", "\u2265": ">=", "\u2264": "<=", "\u2212": "-", "\u2248": "about ", "\u03ba": "kappa", "\u03c9": "omega", "\u03c4": "tau", "\u03c3": "sigma", "\u03c0": "pi", "\u2080": "0", "\u2081": "1", "\u2082": "2", "\u2083": "3", "\u2084": "4", "\u2085": "5", "\u2086": "6", "\u207a": "+", "\u207b": "-" };
const clean = (s: string) => (s || "").replace(/\s+/g, " ").replace(/[^\x20-\x7e\xa0-\xff\u2013\u2014\u2018\u2019\u201c\u201d\u2022\u2026]/g, (c) => MAP[c] ?? "").replace(/\*\*|__|`/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\s+/g, " ").trim();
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
    } else if (l.startsWith("|")) {
      // A table is read row by row: the first cell names the row. The heading row and the rule under it are left out.
      const cells = l.split("|").slice(1, -1).map(clean);
      if (/^\|?[\s:|-]+$/.test(l)) { if (g) g.items.pop(); continue; }
      if (cells.length > 1 && cells.some(Boolean)) { const item = { t: cells[0], d: cells.slice(1).filter(Boolean).join(" | ") }; if (g) g.items.push(item); else groups.push({ h: "Key points", items: [item], text: [] }); }
    } else (g ? g.text : intro).push(clean(l));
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
  // A heading left with nothing under it (its words moved up to the opening) is not drawn.
  for (let i = groups.length - 1; i >= 0; i--) if (!groups[i].text.length && !groups[i].items.length) groups.splice(i, 1);
  // A long opening would not fit one box on one page: only its first lines are boxed, the rest follows as text.
  const long = intro.join(" ").length > 600;
  const first = (long ? intro[0].slice(0, 600) : intro.join(" ")) || clean(d.summary) || `Key points on ${name}.`;
  const rest = long ? [intro[0].slice(600), ...intro.slice(1)].filter(Boolean) : [];
  const items = groups.flatMap((g) => g.items);
  const more = extras(d.cards, items);
  // Concept icons, each loaded once however often it is used.
  const art = new Map<string, Promise<PDFImage | null>>();
  const icon = (n: string) => { if (!art.has(n)) art.set(n, asset(`i-${n}.png`).then((b) => doc.embedPng(b)).catch(() => null)); return art.get(n) as Promise<PDFImage | null>; };
  const draw = async (n: string | null, x: number, top: number, size: number) => { const pic = n ? await icon(n) : null; if (pic) page.drawImage(pic, { x, y: top - size, width: size, height: size }); return !!pic; };
  const fallback = subjectIcon(`${module_} ${lesson}`);
  let page!: PDFPage; let y = 0;
  /** How far down each finished page was used; the rest is cut off, so a page never ends in blank paper. */
  const used: number[] = [];

  const sheet = () => {
    if (page) used.push(y);
    page = doc.addPage([W, H]);
    page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: PAPER });
    y = TOP;
  };
  const room = (h: number) => { if (y - h < BOTTOM) sheet(); };
  /** A rounded card whose top left corner is (x, top). */
  const card = (x: number, top: number, w: number, h: number, color: RGB, r = 16) => page.drawSvgPath(`M ${r} 0 H ${w - r} Q ${w} 0 ${w} ${r} V ${h - r} Q ${w} ${h} ${w - r} ${h} H ${r} Q 0 ${h} 0 ${h - r} V ${r} Q 0 0 ${r} 0 Z`, { x, y: top, color, borderWidth: 0 });
  const lines = (ls: string[], x: number, size: number, f: PDFFont, color: RGB, lead: number) => { for (const l of ls) { page.drawText(l, { x, y: y - size * 0.82, size, font: f, color }); y -= lead; } };
  const heading = async (t: string, hint = "") => {
    const ls = wrap(t, title, 23, IN - 62); const h = Math.max(48, ls.length * 29 + 10); room(h + 130);
    y -= 12;
    await draw(iconFor(t, hint) ?? fallback, M, y, 48);
    const top = y; y -= ls.length === 1 ? 8 : 2;
    lines(ls, M + 62, 23, title, INK, 29); card(M + 62, y - 1, 46, 5, GOLD, 2.5);
    y = top - h - 14;
  };
  const para = (t: string, size = 16) => { for (const l of wrap(t, body, size, IN)) { room(size + 8); lines([l], M, size, body, INK, size + 8); } y -= 12; };
  const box = async (label: string, text: string, tint: RGB, size = 15.5, pic: string | null = null) => {
    const left = pic ? 56 : 0;
    const lab = label ? wrap(label, title, 17, IN - 28 - left) : [], txt = wrap(text, body, size, IN - 28 - left);
    const h = Math.max(pic ? 68 : 0, lab.length * 23 + txt.length * (size + 7) + 22); room(Math.min(h, TOP - BOTTOM));
    card(M - 4, y, IN + 8, h, tint);
    if (pic) await draw(pic, M + 6, y - 12, 44);
    const top = y; y -= 11; lines(lab, M + 10 + left, 17, title, BLUE, 23); lines(txt, M + 10 + left, size, body, INK, size + 7); y = top - h - 12;
  };
  const point = async (n: number, t: string, text: string, pic: string | null = null) => {
    const left = pic ? 48 : 32;
    const lab = t ? wrap(t, title, 17, IN - left - 2) : [], txt = wrap(text, body, 15.5, IN - left - 2);
    const h = Math.max(pic ? 40 : 0, lab.length * 23 + txt.length * 22); room(h + 10);
    if (!pic || !(await draw(pic, M, y - 2, 36))) {
      page.drawCircle({ x: M + 10, y: y - 11, size: 11, color: GOLD });
      const num = String(n); page.drawText(num, { x: M + 10 - title.widthOfTextAtSize(num, 12) / 2, y: y - 15, size: 12, font: title, color: INK });
    }
    const top = y; lines(lab, M + left, 17, title, INK, 23); lines(txt, M + left, 15.5, body, INK, 22); y = top - h - 14;
  };
  /** The things a passage talks about, as a row of pictures with their names. */
  const pictureRow = async (terms_: string[]) => {
    const seen = new Set<string>(); const row: { t: string; pic: string }[] = [];
    for (const t of terms_) { const pic = iconFor(t); if (pic && !seen.has(pic) && t.length <= 34) { seen.add(pic); row.push({ t, pic }); } if (row.length === 4) break; }
    if (row.length < 2) return;
    const cw = IN / row.length, labels = row.map((r) => wrap(r.t, title, 12, cw - 8).slice(0, 3)), h = 62 + Math.max(...labels.map((l) => l.length)) * 15;
    room(h + 12);
    for (const [i, r] of row.entries()) {
      await draw(r.pic, M + i * cw + cw / 2 - 28, y, 56);
      labels[i].forEach((l, k) => page.drawText(l, { x: M + i * cw + cw / 2 - title.widthOfTextAtSize(l, 12) / 2, y: y - 72 - k * 15, size: 12, font: title, color: INK }));
    }
    y -= h + 16;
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
  const map = async (terms_: Item[]) => {
    await heading("The whole topic in one look", name);
    const top = wrap(name, title, 18, IN - 60), th = top.length * 23 + 18;
    room(th + 100);
    card(M + 20, y, IN - 40, th, GOLD);
    y -= 9; for (const l of top) lines([l], W / 2 - title.widthOfTextAtSize(l, 18) / 2, 18, title, INK, 23);
    y -= 12;
    for (const [i, it] of terms_.entries()) {
      const t = wrap(it.t, title, 16.5, IN - 80), clue = wrap(brief(it.d), body, 13.5, IN - 80);
      const h = Math.max(68, t.length * 21 + clue.length * 18 + 18);
      room(h + 10);
      y -= 8; const at = y; card(M, y, IN, h, TINT[i % TINT.length]);
      await draw(iconFor(it.t, it.d) ?? fallback, M + 10, y - (h - 48) / 2, 48);
      y -= (h - t.length * 21 - clue.length * 18) / 2; lines(t, M + 68, 16.5, title, INK, 21); lines(clue, M + 68, 13.5, body, INK, 18); y = at - h;
    }
    y -= 22;
  };
  const pics: { pic: PDFImage; caption: string; max: number }[] = [];
  for (const x of d.pictures ?? []) { const pic = await picture(doc, x.name); if (pic) pics.push({ pic, caption: x.caption, max: x.name.startsWith("nf-") ? 620 : 290 }); } // drawn structures and diagrams need the room to stay readable

  // Cover: the title, the big idea and what the note teaches, so the first page is full of the topic.
  sheet();
  { const pic = mascots[0], h = 132, w = (pic.width * h) / pic.height; page.drawImage(pic, { x: W - M - w, y: H - 170, width: w, height: h }); }
  y = H - 44; lines(wrap(module_, title, 17, IN - 140), M, 17, title, BLUE, 23); lines(wrap(lesson, body, 14, IN - 140), M, 14, body, GREY, 19);
  y -= 10; lines(wrap(name, title, 30, IN - 120), M, 30, title, INK, 36); card(M, y - 2, 70, 7, GOLD, 3.5);
  y = Math.min(y - 26, H - 188);
  if (hero) figure(hero, "", 190);
  await box("The big idea", first, TINT[3], 16, iconFor(name, lesson, first) ?? fallback);
  { const parts = groups.filter((g) => g.h && !/key points/i.test(g.h)).slice(0, 8);
    const list = parts.length >= 2 ? parts.map((g) => ({ t: g.h, hint: `${g.text.join(" ")} ${g.items.map((i) => `${i.t} ${i.d}`).join(" ")}` })) : items.filter((i) => i.t).slice(0, 8).map((i) => ({ t: i.t, hint: i.d }));
    if (list.length >= 2) {
      const cw = (IN - 10) / 2, labels = list.map((x) => wrap(x.t, title, 13, cw - 60).slice(0, 3)), taken = new Set<string>();
      room(110); y -= 4; lines(["In this note"], M, 17, title, INK, 23); y -= 8;
      for (let i = 0; i < list.length; i += 2) {
        const h = Math.max(56, Math.max(...labels.slice(i, i + 2).map((l) => l.length)) * 17 + 16); room(h + 8);
        for (let k = 0; k < 2 && i + k < list.length; k++) {
          const x = M + k * (cw + 10), all = [...iconsIn(list[i + k].t), ...iconsIn(list[i + k].hint)], pick = all.find((n) => !taken.has(n)) ?? all[0] ?? fallback; taken.add(pick);
          card(x, y, cw, h, TINT[(i + k) % TINT.length], 14); await draw(pick, x + 7, y - (h - 42) / 2, 42);
          const ls = labels[i + k]; ls.forEach((l, n) => page.drawText(l, { x: x + 56, y: y - (h - ls.length * 17) / 2 - 11 - n * 17, size: 13, font: title, color: INK }));
        }
        y -= h + 8;
      }
      y -= 8;
    } }
  // The topic map is built from the section's defined terms, or from the words set in bold when the text is written as prose.
  let terms = items.filter((x) => x.t && x.t.length >= 5).slice(0, 6);
  if (true) {
    const flat = clean(d.body.replace(/!\[[^\]]*\]\([^)]*\)/g, " ").replace(/^#+.*$/gm, " ").replace(/^[ \t]*[-*•][ \t]+/gm, "").replace(/^[ \t]*\d+[.)][ \t].*$/gm, " ")).replace(/\*\*/g, "");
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
  if (terms.length >= 3) await map(terms);
  // Pictures sit between the notes, not in a block of their own.
  const queue = pics.slice();
  const show = () => { const x = queue.shift(); if (x) figure(x.pic, x.caption, x.max); };
  show();
  rest.forEach((t) => para(t));
  const bold = (t: string) => [...d.body.matchAll(/\*\*([^*\n]{3,34})\*\*/g)].map((m) => clean(m[1])).filter((w) => t.includes(w));
  let n = 0;
  for (const [gi, g] of groups.entries()) {
    n = 0;
    const said = `${g.text.join(" ")} ${g.items.map((i) => `${i.t} ${i.d}`).join(" ")}`;
    await heading(gi === 0 && /key points/i.test(g.h) ? "Get these first" : /more key points/i.test(g.h) ? "Go a step deeper" : g.h, said);
    g.text.forEach((t, k) => { para(t); if (k % 4 === 3) show(); });
    if (g.text.length) await pictureRow(bold(g.text.join(" ")));
    for (const [k, i] of g.items.entries()) { const pic = iconFor(i.t, i.d); if (gi === 0 && i.t) await box(i.t, i.d, TINT[k % 4], 15.5, pic ?? fallback); else await point(++n, i.t, i.d, pic); if (k % 4 === 3) show(); }
    const c = g.items.filter((i) => i.t && i.t.length >= 6);
    if (c.length > 2) await box("Stop and think", `Cover the page. Can you explain "${c[c.length - 1].t}" to a friend in one breath?`, TINT[3], 15.5, "target");
    show();
    if (gi % 3 === 1 || gi === groups.length - 1) buddy();
  }
  while (queue.length) show();
  if (!turn) buddy();

  if (more.length) {
    await heading("Ask yourself", "question");
    para("Read the question, answer it aloud, then read on to check.", 14.5);
    for (const [i, m] of more.entries()) await box(m.q, m.a, TINT[i % 4], 15.5, iconFor(m.a, m.q) ?? fallback);
  }

  const recall = items.filter((i) => i.t).slice(0, 10);
  if (recall.length >= 3) {
    sheet(); await heading("Cover and recall", "test"); para("Name each one. The answers are on the next page.", 14.5);
    for (const [i, r] of recall.entries()) await point(i + 1, "", r.d);
    sheet(); await heading("Answers", "key");
    for (const [i, r] of recall.entries()) await point(i + 1, "", r.t, iconFor(r.t, r.d));
    await box("Score yourself", `${recall.length} out of ${recall.length} means you are ready for the quiz. Anything less, go back to the ones you missed.`, TINT[0], 15.5, "target");
  }
  used.push(y);

  const all = doc.getPages();
  all.forEach((p, i) => {
    const t = `${i + 1} / ${all.length}`, low = Math.max(0, Math.min(used[i] - 40, H - 260));
    p.drawText("Kennis", { x: 70, y: low + (H - low) / 2 - 110, size: 120, font: title, color: INK, opacity: 0.035, rotate: degrees(28) });
    p.drawText(t, { x: W / 2 - body.widthOfTextAtSize(t, 14) / 2, y: low + 16, size: 14, font: body, color: GREY });
    p.drawText("Kennis", { x: W - M - title.widthOfTextAtSize("Kennis", 13), y: low + 16, size: 13, font: title, color: GREY });
    p.setMediaBox(0, low, W, H - low);
  });
  return doc.save();
}
