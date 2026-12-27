"use client";
import { useEffect, useRef, useState } from "react";
import { sfx } from "@/lib/sfx";

type Pop = { id: number; amount: number; label: string };

/** A pop-up that tells the learner exactly how much XP they just earned, and for what. */
export function XpToast() {
  const [pops, setPops] = useState<Pop[]>([]);
  const n = useRef(0);
  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ amount: number; label: string }>).detail; if (!d) return;
      const id = ++n.current; setPops((p) => [...p.slice(-2), { id, amount: d.amount, label: d.label }]);
      try { if (d.amount) sfx.win(); else sfx.tap(); } catch { /* no sound */ }
      setTimeout(() => setPops((p) => p.filter((x) => x.id !== id)), 3200);
    };
    window.addEventListener("xs-xp", on); return () => window.removeEventListener("xs-xp", on);
  }, []);
  if (!pops.length) return null;
  return (<div aria-live="polite" className="pointer-events-none fixed inset-x-0 z-[120] flex flex-col items-center gap-2 px-4" style={{ bottom: "calc(env(safe-area-inset-bottom, 0px) + 92px)" }}>
    <style>{`@keyframes xp-pop{0%{transform:translateY(24px) scale(.8);opacity:0}15%{transform:translateY(0) scale(1.06);opacity:1}25%{transform:scale(1)}85%{opacity:1}100%{transform:translateY(-14px);opacity:0}}.xp-pop{animation:xp-pop 3.2s ease both}@media (prefers-reduced-motion:reduce){.xp-pop{animation:none}}`}</style>
    {pops.map((p) => (<div key={p.id} className="xp-pop flex items-center gap-3 rounded-2xl border-2 border-b-4 px-4 py-2.5" style={{ background: "#17130a", borderColor: "#FFC800", color: "#fff", boxShadow: "0 10px 30px rgba(0,0,0,.35)" }}>
      <span className="grid size-9 place-items-center rounded-full text-lg" style={{ background: "#FFC800", color: "#3a2a00" }} aria-hidden>{p.amount ? "⚡" : "i"}</span>
      {p.amount ? <span className="leading-tight"><span className="block text-xl font-black" style={{ color: "#FFC800" }}>+{p.amount} XP added</span><span className="block text-xs font-bold" style={{ color: "#e9e6da" }}>{p.label}</span></span> : <span className="max-w-[16rem] text-sm font-bold leading-snug">{p.label}</span>}</div>))}
  </div>);
}
