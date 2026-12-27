"use client";
import { useEffect, useRef, useState } from "react";
import { Bee } from "@/components/Bee";

/** Zeni, the Xenia Sprint bee, in 3D: bobs, blinks, waves, flaps and follows your finger. Tap Zeni to make Zeni jump. Falls back to the picture if 3D is not available. */
export function Zeni3D({ size = 160, wave = true }: { size?: number; wave?: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let dead = false; let stop = () => {};
    import("@/lib/zeniScene").then(({ createZeni }) => {
      if (dead || !host.current) return;
      try { const z = createZeni(size, { wave }); host.current.replaceChildren(z.canvas); stop = z.dispose; } catch { setFailed(true); }
    }).catch(() => setFailed(true));
    return () => { dead = true; stop(); };
  }, [size, wave]);
  if (failed) return <Bee pose="welcome" size={size} />;
  return <div ref={host} role="img" aria-label="Zeni, the Xenia Sprint bee" style={{ width: size, height: size }} className="mx-auto shrink-0" />;
}
