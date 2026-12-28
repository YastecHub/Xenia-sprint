import { PDFDocument, StandardFonts, rgb, type PDFPage } from "pdf-lib";
import sharp from "sharp";
import type { PhotoSet } from "./photoSets";

const W = 595;
const H = 842;
const M = 36;

async function download(id: string): Promise<Buffer | null> {
  const res = await fetch(`https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`);
  if (!res.ok || (res.headers.get("content-type") ?? "").includes("text/html")) return null;
  // Apply the camera rotation once, so the crop fractions match the upright picture.
  return sharp(Buffer.from(await res.arrayBuffer())).rotate().toBuffer();
}

/** Lays the question crops out one under another on A4 pages, numbered, under one title. */
export async function photoPdf(set: PhotoSet): Promise<Uint8Array | null> {
  const ids = [...new Set(set.shots.map((s) => s[0]))];
  const files = new Map(await Promise.all(ids.map(async (id) => [id, await download(id)] as const)));
  const doc = await PDFDocument.create();
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const plain = await doc.embedFont(StandardFonts.Helvetica);
  const grey = rgb(0.45, 0.45, 0.45);

  let page: PDFPage = doc.addPage([W, H]);
  page.drawText(set.title, { x: M, y: H - M - 14, size: 16, font: bold });
  page.drawText("Shared by students. A ticked option is that student's own pick and may be wrong.", {
    x: M, y: H - M - 32, size: 9, font: plain, color: grey,
  });
  let y = H - M - 48;
  let n = 0;

  for (const [id, x0, y0, x1, y1] of set.shots) {
    const file = files.get(id);
    if (!file) continue;
    const { width = 0, height = 0 } = await sharp(file).metadata();
    const left = Math.round(x0 * width);
    const top = Math.round(y0 * height);
    const { data, info } = await sharp(file)
      .extract({ left, top, width: Math.min(width - left, Math.round((x1 - x0) * width)), height: Math.min(height - top, Math.round((y1 - y0) * height)) })
      .resize({ width: 900, withoutEnlargement: true })
      .jpeg({ quality: 74 })
      .toBuffer({ resolveWithObject: true });
    const label = set.numbered ? 18 : 0;
    const wide = info.width > info.height * 1.7; // photos of a laptop screen need the full width
    const maxW = set.numbered && !wide ? 400 : W - 2 * M;
    const maxH = H - 2 * M - label;
    const scale = Math.min(maxW / info.width, maxH / info.height);
    const w = info.width * scale;
    const h = info.height * scale;
    if (y - h - label < M) {
      page = doc.addPage([W, H]);
      y = H - M;
    }
    n += 1;
    if (set.numbered) page.drawText(`Question ${n}`, { x: M, y: y - 12, size: 12, font: bold });
    y -= label;
    page.drawImage(await doc.embedJpg(data), { x: M, y: y - h, width: w, height: h });
    y -= h + 10;
    page.drawLine({ start: { x: M, y: y }, end: { x: W - M, y: y }, thickness: 0.5, color: rgb(0.85, 0.85, 0.85) });
    y -= 10;
  }
  return n ? doc.save() : null;
}
