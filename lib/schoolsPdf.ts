import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage, type RGB } from "pdf-lib";
import type { buildReport, Joined } from "./schoolsReport";

const W = 595.28, H = 841.89, M = 44, CW = W - M * 2;
const INK = rgb(0.1, 0.11, 0.15), MUTED = rgb(0.42, 0.45, 0.52), LINE = rgb(0.86, 0.87, 0.9), TINT = rgb(0.965, 0.97, 0.98), GOLD = rgb(0.98, 0.72, 0.08), WHITE = rgb(1, 1, 1);
// The built-in PDF fonts draw Latin letters only, so emojis in names are left out.
const text = (s: string) => s.normalize("NFKC").replace(/[^\x20-\x7e\xa0-\xff\u2013\u2014\u2018\u2019\u201c\u201d]/g, "").replace(/\s+/g, " ").trim();
const day = (d: string | Date) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" });

export async function schoolsPdf(r: ReturnType<typeof buildReport>, on = new Date(), names = true) {
  const doc = await PDFDocument.create();
  doc.setTitle("Xenia Sprint: schools and levels");
  const reg = await doc.embedFont(StandardFonts.Helvetica), bold = await doc.embedFont(StandardFonts.HelveticaBold);
  let page!: PDFPage, y = 0;
  const add = () => { page = doc.addPage([W, H]); y = H - M; };
  const fit = (s: string, f: PDFFont, size: number, max: number) => {
    let t = text(s);
    if (f.widthOfTextAtSize(t, size) <= max) return t;
    while (t && f.widthOfTextAtSize(t + "...", size) > max) t = t.slice(0, -1);
    return t.trimEnd() + "...";
  };
  const put = (s: string, x: number, at: number, size = 10, f: PDFFont = reg, color: RGB = INK, right = false) =>
    page.drawText(text(s), { x: right ? x - f.widthOfTextAtSize(text(s), size) : x, y: at, size, font: f, color });
  const box = (x: number, at: number, width: number, height: number, color: RGB) => page.drawRectangle({ x, y: at, width, height, color });
  const rule = (at: number, color: RGB = LINE, thickness = 0.6) => page.drawLine({ start: { x: M, y: at }, end: { x: W - M, y: at }, color, thickness });

  add();
  put("XENIA SPRINT", M, y - 9, 9, bold, MUTED);
  put(day(on), W - M, y - 9, 9, reg, MUTED, true);
  put("Schools and levels", M, y - 40, 26, bold);
  box(M, y - 54, 46, 4, GOLD);
  y -= 78;

  const stats: [string, number][] = [["Students", r.total], ["Schools", r.named], ...r.levels.map((l): [string, number] => [l, r.count(r.people, l)])];
  const per = Math.min(4, stats.length), gap = 10, bw = (CW - gap * (per - 1)) / per;
  stats.forEach(([label, n], i) => {
    const x = M + (i % per) * (bw + gap), top = y - Math.floor(i / per) * 62;
    box(x, top - 52, bw, 52, TINT);
    put(String(n), x + 12, top - 26, 20, bold);
    put(fit(label, reg, 9, bw - 24), x + 12, top - 42, 9, reg, MUTED);
  });
  y -= Math.ceil(stats.length / per) * 62 + 14;

  // Summary table
  const colW = 70, totalW = 46;
  const nameW = CW - totalW - r.levels.length * colW - 30;
  const levelX = (i: number) => W - M - 8 - totalW - (r.levels.length - 1 - i) * colW;
  const head = () => {
    box(M, y - 22, CW, 22, INK);
    put("School", M + 8, y - 15, 9, bold, WHITE);
    r.levels.forEach((l, i) => put(fit(l.replace(" medicine", ""), bold, 9, colW - 6), levelX(i), y - 15, 9, bold, WHITE, true));
    put("Total", W - M - 8, y - 15, 9, bold, WHITE, true);
    y -= 22;
  };
  put("Students by school", M, y, 13, bold); y -= 10; head();
  const row = (label: string, rows: Joined[], n: number, strong = false) => {
    if (y - 16 < M + 8) { add(); head(); }
    if (strong) box(M, y - 16, CW, 16, TINT); else if (n % 2) box(M, y - 16, CW, 16, TINT);
    put(`${strong ? "" : `${n + 1}.  `}${fit(label, strong ? bold : reg, 9.5, nameW)}`, M + 8, y - 11.5, 9.5, strong ? bold : reg);
    r.levels.forEach((l, i) => put(String(r.count(rows, l)), levelX(i), y - 11.5, 9.5, strong ? bold : reg, INK, true));
    put(String(rows.length), W - M - 8, y - 11.5, 9.5, bold, INK, true);
    y -= 16; rule(y);
  };
  r.list.forEach(([s, rows], i) => row(s, rows, i));
  row("All schools", r.people, r.list.length, true);

  // Names under each school, unless only the breakdown is wanted.
  if (names) add();
  if (names) put("Who joined from each school", M, y - 14, 16, bold);
  y -= 36;
  const cols = [M + 8, M + 34, M + 300];
  for (const [school, rows] of names ? r.list : []) {
    const bar = (more = false) => {
      box(M, y - 22, CW, 22, TINT); box(M, y - 22, 3, 22, GOLD);
      put(fit(school + (more ? " (continued)" : ""), bold, 10.5, CW - 90), M + 12, y - 15, 10.5, bold);
      put(`${rows.length} ${rows.length === 1 ? "student" : "students"}`, W - M - 8, y - 15, 9, reg, MUTED, true);
      y -= 22;
    };
    if (y - 22 - 17 * Math.min(3, rows.length) < M + 16) add();
    bar();
    rows.forEach((p, i) => {
      if (y - 17 < M + 16) { add(); bar(true); }
      put(String(i + 1), cols[0], y - 12, 8.5, reg, MUTED);
      put(fit(p.name || "", reg, 9.5, cols[2] - cols[1] - 10) || "No name", cols[1], y - 12, 9.5);
      put(p.level, cols[2], y - 12, 9.5, reg, MUTED);
      put(day(p.joined), W - M - 8, y - 12, 9.5, reg, MUTED, true);
      y -= 17; rule(y, LINE, 0.4);
    });
    y -= 16;
  }

  const pages = doc.getPages();
  pages.forEach((p, i) => {
    page = p;
    put("Xenia Sprint  |  Schools and levels", M, 26, 8, reg, MUTED);
    put(`Page ${i + 1} of ${pages.length}`, W - M, 26, 8, reg, MUTED, true);
  });
  return doc.save();
}
