"use client";
import { useEffect, useState } from "react";
import { applyAnim } from "@/lib/prefs";

/* Twelve pieces, mostly leaves, with two small flowers. Fixed values so the server and phone draw the same thing. */
const ART = ["leaf1", "leaf2", "leaf3", "petal-white", "leaf4", "leaf5", "leaf1", "leaf3", "petal-yellow", "leaf2", "leaf5", "leaf4"];
const PIECES = ART.map((n, i) => {
  const flower = n.startsWith("petal");
  return { n, x: `${(i * 83 + 5) % 96}%`, s: `${flower ? 13 : 17 + ((i * 7) % 12)}px`, d: `${11 + ((i * 5) % 8)}s`, w: `-${(i * 2.9) % 17}s`, dx: `${(i % 2 ? 1 : -1) * (18 + ((i * 11) % 28))}px`, r: `${(i * 67) % 360}deg`, t: `${(i % 2 ? -1 : 1) * (140 + ((i * 31) % 160))}deg`, o: flower ? 0.9 : 0.85 };
});

/** The Xenia Sprint nature theme: leaves drifting down behind the menus. Can be switched off in settings. */
export function Foliage() {
  const [on, setOn] = useState(false);
  useEffect(() => { applyAnim(); let off = false; try { off = localStorage.getItem("xs-snow") === "off"; } catch { /* ignore */ } setOn(!off); }, []);
  if (!on) return null;
  return (<div className="leaffall" aria-hidden>{PIECES.map((p, i) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img key={i} src={`/foliage/${p.n}.webp`} alt="" draggable={false} style={{ "--x": p.x, "--s": p.s, "--d": p.d, "--w": p.w, "--dx": p.dx, "--r": p.r, "--t": p.t, "--o": p.o } as React.CSSProperties} />))}</div>);
}
