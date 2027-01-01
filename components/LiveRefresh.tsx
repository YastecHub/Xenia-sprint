"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Re-reads the page every few minutes while it is on screen, and when you come back to it after half a minute or more. Each read costs the server a whole page, so keep it slow. */
export function LiveRefresh({ every = 180000 }: { every?: number }) {
  const r = useRouter();
  useEffect(() => {
    let ranAt = Date.now();   // coming back fires two events; only the first one counts
    const go = () => { if (document.visibilityState !== "visible" || Date.now() - ranAt < 30_000) return; ranAt = Date.now(); r.refresh(); };
    const t = setInterval(go, every);
    document.addEventListener("visibilitychange", go); window.addEventListener("focus", go);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", go); window.removeEventListener("focus", go); };
  }, [r, every]);
  return null;
}
