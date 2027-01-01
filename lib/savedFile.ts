import { createHash, randomUUID } from "node:crypto";

type Store = { match(key: string): Promise<Response | undefined>; put(key: string, r: Response): Promise<void> };
// Raise this when the drawing code for covers or notes changes, so old copies are not used again.
const VERSION = "1";

/** On a server with a disk: set XS_SAVE_DIR to a folder outside the site, and finished files are kept there. */
async function onDisk(dir: string, name: string, make: () => Promise<Uint8Array>): Promise<Uint8Array> {
  const { mkdir, readFile, rename, writeFile } = await import("node:fs/promises");
  const at = `${dir}/${VERSION}-${name}`;
  const hit = await readFile(/*turbopackIgnore: true*/ at).catch(() => null);
  if (hit) return hit;
  const made = await make();
  try {
    // Written beside its final name first, so nobody is ever sent half a file.
    const part = `${at}.${randomUUID()}`;
    await mkdir(/*turbopackIgnore: true*/ dir, { recursive: true }); await writeFile(/*turbopackIgnore: true*/ part, made); await rename(/*turbopackIgnore: true*/ part, at);
  } catch (e) { console.error("saved-file", e); }
  return made;
}

/** Runs slow work once and keeps the result, so the next student gets the finished copy. Kept for a month on Cloudflare, on disk with XS_SAVE_DIR, and nowhere else.
 *  `key` must name everything the result depends on. Call it only after the plan and visibility checks: the copy is shared by everyone who passes them.
 *  Nobody can open a copy by its address, because on Cloudflare the worker answers every request before this store is looked at. */
export async function savedFile(key: string, type: string, make: () => Promise<Uint8Array>): Promise<Uint8Array> {
  const name = createHash("sha256").update(key).digest("hex");
  if (process.env.XS_CF !== "1") return process.env.XS_SAVE_DIR ? onDisk(process.env.XS_SAVE_DIR, name, make) : make();
  const store = (globalThis as unknown as { caches?: { default?: Store } }).caches?.default;
  if (!store) return make();
  const at = `https://xeniasprint.com/__saved/${VERSION}/${name}`;
  const hit = await store.match(at).catch(() => undefined);
  if (hit) return new Uint8Array(await hit.arrayBuffer());
  const made = await make();
  await store.put(at, new Response(made as unknown as BodyInit, { headers: { "Content-Type": type, "Cache-Control": "public, max-age=2592000" } })).catch((e) => console.error("saved-file", e));
  return made;
}
