import { slideVisible } from "@/lib/slideVisible";
import { PDFDocument, PDFDict, PDFName, PDFNumber, rgb } from "pdf-lib";
import { isFreeNote } from "@/lib/freeNotes";
import { HIDDEN } from "@/lib/driveProbe";
import { supabaseServer } from "@/lib/supabase/server";
import { textbookLocked } from "@/lib/textbookLock";
import { readAsset } from "@/lib/assets";
import { savedFile } from "@/lib/savedFile";
import { driveId } from "@/lib/driveCopies";
import { autoSectionId, autoPart } from "@/lib/autoNotesLoad";
import { handPdf, type HandData } from "@/lib/handNotes";
import { loadSection, loadDeck } from "@/lib/handNotesLoad";
import { hasConverted } from "@/lib/driveProbe";
import { CONV_IDS } from "@/lib/convIds";
import { CLASS_IDS } from "@/lib/classFiles";
import { PHOTO_SETS } from "@/lib/photoSets";
import { photoPdf } from "@/lib/photoPdf";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
const ID = /^[A-Za-z0-9_-]{10,80}$/;

async function withDiagrams(made: Uint8Array, stored: URL, cookie: string) {
  // Vercel carries only a few of the ready-made decks inside this function, so the rest are fetched from the site itself.
  const file = await readAsset("own", stored.pathname.slice("/own/".length)).catch(async () => {
    const res = await fetch(stored, { headers: { cookie } }); if (!res.ok) throw new Error(`file ${stored.pathname} ${res.status}`);
    return res.arrayBuffer();
  });
  const old = await PDFDocument.load(file);
  // 1280 wide is the paper background; any other picture is a diagram.
  const pick = old.getPages().flatMap((p, i) => {
    const x = p.node.Resources()?.lookupMaybe(PDFName.of("XObject"), PDFDict);
    const has = x?.keys().some((k) => { const d = (x.lookup(k) as unknown as { dict?: PDFDict }).dict; const w = d?.lookupMaybe(PDFName.of("Width"), PDFNumber)?.asNumber() ?? 0; return w > 200 && w !== 1280; });
    return has ? [i] : [];
  });
  if (!pick.length) return made;
  const doc = await PDFDocument.load(made);
  for (const p of await doc.copyPages(old, pick)) doc.addPage(p);
  return doc.save();
}

/** A landscape slide deck as tall pages: three slides under one another on paper, so it fills a phone screen like the written notes. */
async function stacked(stored: URL, cookie: string) {
  const file = await readAsset("own", stored.pathname.slice("/own/".length)).catch(async () => {
    const res = await fetch(stored, { headers: { cookie } }); if (!res.ok) throw new Error(`file ${stored.pathname} ${res.status}`);
    return res.arrayBuffer();
  });
  const old = await PDFDocument.load(file);
  const out = await PDFDocument.create();
  const pages = await out.embedPages(old.getPages());
  const W = 480, M = 12, GAP = 10, PER = 3;
  const w = W - M * 2, hs = pages.map((p) => (p.height * w) / p.width);
  for (let i = 0; i < pages.length; i += PER) {
    const group = pages.slice(i, i + PER), H = M * 2 + group.reduce((n, _, k) => n + hs[i + k], 0) + GAP * (PER - 1);
    const pg = out.addPage([W, H]);
    pg.drawRectangle({ x: 0, y: 0, width: W, height: H, color: rgb(1, 0.992, 0.958) });
    let y = H - M;
    group.forEach((p, k) => { const h = hs[i + k]; y -= h; pg.drawPage(p, { x: M, y, width: w, height: h }); y -= GAP; });
  }
  return out.save();
}

/** A written deck as tall pages. Diagram pages of the ready-made file are kept at the end. */
async function written(note: HandData, stored?: URL, cookie = "") {
  // The key holds the whole text of the note, so editing a section makes a new file at once.
  const out = await savedFile(`written|${stored?.pathname ?? ""}|${JSON.stringify(note)}`, "application/pdf", async () => {
    const made = await handPdf(note);
    return stored ? withDiagrams(made, stored, cookie) : made;
  }).catch(() => handPdf(note));   // the diagrams could not be added: send the notes alone and do not keep that copy
  return new Response(Buffer.from(out), { headers: { "Content-Type": "application/pdf", "Cache-Control": "private, max-age=3600", "Content-Disposition": "inline" } });
}

/** Streams a class file to signed-in learners without exposing its name or a Drive link. Only files that belong to the library are served. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (HIDDEN.has(id)) return new Response("Not found", { status: 404 });
  if (!ID.test(id)) return new Response("Not found", { status: 404 });
  const sb = await supabaseServer();
  const { data: u } = await sb.auth.getUser();
  if (!u.user) return new Response("Unauthorized", { status: 401 });
  if (await textbookLocked(sb, id)) return new Response("Not found", { status: 404 });
  // In free mode only the first slide of each module opens; textbooks, notes and everything else need a plan.
  const { data: access } = await sb.rpc("has_access");
  if (access === false) {
    if (!isFreeNote(id)) return new Response("Not found", { status: 404 });
    // The first three pages of the one free note of a module. The rest is never sent.
    const three = await savedFile(`first3|${id}`, "application/pdf", async () => {
      const full = await PDFDocument.load(await readAsset("own", `${id.slice(4)}.pdf`));
      const cut = await PDFDocument.create();
      for (const p of await cut.copyPages(full, full.getPageIndices().slice(0, 3))) cut.addPage(p);
      return cut.save();
    });
    return new Response(Buffer.from(three), { headers: { "Content-Type": "application/pdf", "Cache-Control": "private, no-store", "Content-Disposition": "inline" } });
  }
  const auto = autoSectionId(id);
  if (auto) { const note = await loadSection(sb, auto, autoPart(id)); if (!note) return new Response("Not found", { status: 404 }); return written(note); }
  if (id.startsWith("own-")) {
    const stored = new URL(`/own/${id.slice(4)}.pdf`, req.url);
    try { const note = await loadDeck(sb, id); if (note) return await written(note, stored, req.headers.get("cookie") ?? ""); } catch (e) { console.error("hand-notes", id, e); }
    // Ready-made landscape decks (anatomy, PHS 201a) come as tall pages too.
    try { const out = await savedFile(`stacked|${stored.pathname}`, "application/pdf", () => stacked(stored, req.headers.get("cookie") ?? "")); return new Response(Buffer.from(out), { headers: { "Content-Type": "application/pdf", "Cache-Control": "private, max-age=3600", "Content-Disposition": "inline" } }); } catch (e) { console.error("stack", id, e); }
    return Response.redirect(stored, 307);
  }
  const [a, b] = await Promise.all([
    sb.from("library_items").select("drive_id").eq("drive_id", id).limit(1),
    slideVisible(sb, { id }),
  ]);
  if (!CLASS_IDS.has(id) && !a.data?.length && !b) return new Response("Not found", { status: 404 });
  if (PHOTO_SETS[id]) {
    const made = await photoPdf(PHOTO_SETS[id]);
    if (!made) return new Response("Unavailable", { status: 415 });
    return new Response(Buffer.from(made), { headers: { "Content-Type": "application/pdf", "Cache-Control": "private, max-age=3600", "Content-Disposition": "inline" } });
  }
  if (CONV_IDS.has(id)) {
    // Too many to pack into this function, so they are read from the site itself (the proxy asks for a plan there too).
    const range = req.headers.get("range");
    const r = await fetch(new URL(`/conv/${id}.pdf`, req.url), { headers: { cookie: req.headers.get("cookie") ?? "", ...(range ? { Range: range } : {}) }, redirect: "manual", cache: "no-store" });
    if (!r.ok || !r.body) return new Response("Unavailable", { status: 415 });
    const h = new Headers({ "Content-Type": "application/pdf", "Accept-Ranges": "bytes", "Cache-Control": "private, max-age=3600", "Content-Disposition": "inline" });
    for (const k of ["content-length", "content-range"]) { const v = r.headers.get(k); if (v) h.set(k, v); }
    return new Response(r.body, { status: r.status, headers: h });
  }
  if (hasConverted(id)) {
    const buf = await readAsset("ppt", `${id}.pdf`);
    const h = new Headers({ "Content-Type": "application/pdf", "Accept-Ranges": "bytes", "Cache-Control": "private, max-age=3600", "Content-Disposition": "inline" });
    const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") ?? "");
    if (m && (m[1] || m[2])) {
      const n = buf.length;
      const start = m[1] ? Math.min(+m[1], n - 1) : Math.max(0, n - +m[2]);
      const end = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
      h.set("Content-Range", `bytes ${start}-${end}/${n}`); h.set("Content-Length", String(end - start + 1));
      return new Response(new Uint8Array(buf.subarray(start, end + 1)), { status: 206, headers: h });
    }
    h.set("Content-Length", String(buf.length));
    return new Response(new Uint8Array(buf), { headers: h });
  }
  const src = driveId(id);
  const range = req.headers.get("range");
  const headers: Record<string, string> = { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36" };
  if (range) headers.Range = range;
  const isHtml = (r: Response) => (r.headers.get("content-type") ?? "").includes("text/html");
  const urls = [
    `https://drive.usercontent.google.com/download?id=${src}&export=download&authuser=0&confirm=t`,
    `https://drive.google.com/uc?export=download&id=${src}&confirm=t`,
  ];
  let up: Response | null = null;
  let cookie = "";
  for (const u of urls) {
    let r = await fetch(u, { headers, redirect: "follow" });
    if (r.ok && isHtml(r)) {
      // Drive's "can't scan for viruses" page carries a form with a one-time token; follow it.
      const html = await r.text();
      const sc = (r.headers.getSetCookie?.() ?? []).map((c) => c.split(";")[0]).join("; ");
      cookie = sc;
      const m = html.match(/<form[^>]*id="download-form"[^>]*action="([^"]+)"/) || html.match(/<form[^>]*action="([^"]+)"[^>]*id="download-form"/);
      if (m) {
        const inputs = [...html.matchAll(/<input[^>]*type="hidden"[^>]*name="([^"]+)"[^>]*value="([^"]*)"/g)];
        const q = new URLSearchParams(inputs.map((x) => [x[1], x[2].replace(/&amp;/g, "&")] as [string, string]));
        const target = m[1].replace(/&amp;/g, "&") + (m[1].includes("?") ? "&" : "?") + q.toString();
        r = await fetch(target, { headers: cookie ? { ...headers, Cookie: cookie } : headers, redirect: "follow" });
      } else { console.error("drive-html", id, r.status, html.slice(0, 200).replace(/\s+/g, " ")); continue; }
    }
    if (r.ok && r.body && !isHtml(r)) { up = r; break; }
    console.error("drive-fail", id, r.status, r.headers.get("content-type"));
  }
  if (!up) return new Response("Unavailable", { status: 415 });
  const h = new Headers({ "Content-Type": "application/pdf", "Accept-Ranges": "bytes", "Cache-Control": "private, max-age=3600", "Content-Disposition": "inline" });
  for (const k of ["content-length", "content-range"]) { const v = up.headers.get(k); if (v) h.set(k, v); }
  return new Response(up.body, { status: up.status, headers: h });
}
