import { supabaseBrowser } from "@/lib/supabase/client";

/** One shared answer for repeated read-only calls (wallet, hearts) so a page does not ask the database the same thing from five components. Failed answers are never kept. */
const store = new Map<string, { t: number; p: Promise<unknown> }>();

export function cachedRpc<T>(name: string, ttl = 15000): Promise<T | null> {
  const hit = store.get(name);
  if (hit && Date.now() - hit.t < ttl) return hit.p as Promise<T | null>;
  const p = Promise.resolve(supabaseBrowser().rpc(name)).then(
    ({ data, error }) => { if (error || data == null) store.delete(name); return (data as T) ?? null; },
    () => { store.delete(name); return null; },
  );
  store.set(name, { t: Date.now(), p });
  return p;
}

export const bustRpc = (name?: string) => { if (name) store.delete(name); else store.clear(); };

if (typeof window !== "undefined") {
  // Registered before any component, so it runs first and the next read is fresh.
  window.addEventListener("xs-wallet", () => bustRpc("my_wallet"));
  window.addEventListener("xs-hearts", () => bustRpc("my_hearts"));
}
