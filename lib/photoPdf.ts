import { PDFDocument } from "pdf-lib";
import sharp from "sharp";
import type { Shot } from "@/lib/photoSets";

async function shot(s: Shot): Promise<Buffer | null> {
  const [id, cut] = typeof s === "string" ? [s, 0] : s;
  try {
    const r = await fetch(`https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`, { signal: AbortSignal.timeout(20000) });
    if (!r.ok) return null;
    let img = sharp(Buffer.from(await r.arrayBuffer())).rotate();
    if (cut) {
      const { data, info } = await img.toBuffer({ resolveWithObject: true });
      const top = Math.round(info.height * cut);
      img = sharp(data).extract({ left: 0, top, width: info.width, height: info.height - top });
    }
    return await img.resize({ width: 1000, withoutEnlargement: true }).jpeg({ quality: 72 }).toBuffer();
  } catch (e) { console.error("photo-shot", id, e); return null; }
}

/** One page per screenshot. A picture that cannot be read is left out; null when none can. */
export async function photoPdf(shots: Shot[]) {
  const doc = await PDFDocument.create();
  for (const b of await Promise.all(shots.map(shot))) {
    if (!b) continue;
    const pic = await doc.embedJpg(b);
    doc.addPage([pic.width, pic.height]).drawImage(pic, { x: 0, y: 0, width: pic.width, height: pic.height });
  }
  return doc.getPageCount() ? doc.save() : null;
}
