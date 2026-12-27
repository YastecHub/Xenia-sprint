"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { sfx } from "@/lib/sfx";
import { supabaseBrowser } from "@/lib/supabase/client";

type Pop = { id: number; amount: number; label: string };
const SEEN = "xs-xp-seen";
const LABEL: Record<string, string> = {
  section_done: "Section studied", video_done: "Video watched", slides_done: "Slide deck studied", cards_done: "Flashcards reviewed", practice_done: "Practice test",
  lesson_complete: "Lesson finished", quiz_complete: "Quiz finished", perfect_quiz: "Perfect quiz", correct_answer: "Correct answers", unit_complete: "Unit finished",
  match_madness: "Match Madness", lobby_game: "Lobby game", quiz_speed: "Speed bonus", legendary: "Legendary challenge", month_prize: "Prize",
};
const label = (r: string) => LABEL[r] ?? (r.startsWith("streak") ? "Streak reward" : "XP earned");

/** Pops up every time XP is earned, for anything: studying, practice, quizzes, games. Shows what the database actually paid. */
export function XpToast() {
  const [pops, setPops] = useState<Pop[]>([]);
  const n = useRef(0); const uid = useRef<string | null>(null); const busy = useRef(false); const path = usePathname();
  const push = useCallback((amount: number, text: string) => {
    const id = ++n.current; setPops((p) => [...p.slice(-3), { id, amount, label: text }]);
    try { if (amount) sfx.win(); else sfx.tap(); } catch { /* no sound */ }
    setTimeout(() => setPops((p) => p.filter((x) => x.id !== id)), 3600);
  }, []);
  const check = useCallback(async () => {
    if (busy.current) return; busy.current = true;
    try {
      const sb = supabaseBrowser();
      if (!uid.current) { const { data: { session } } = await sb.auth.getSession(); uid.current = session?.user.id ?? null; }
      if (!uid.current) return;
      let seen = ""; try { seen = localStorage.getItem(SEEN) ?? ""; } catch { /* ignore */ }
      if (!seen) {   // first time on this phone: start from the latest XP, announce nothing old
        const { data: last } = await sb.from("xp_events").select("created_at").eq("user_id", uid.current).order("created_at", { ascending: false }).limit(1);
        try { localStorage.setItem(SEEN, (last?.[0]?.created_at as string | undefined) ?? new Date().toISOString()); } catch { /* ignore */ }
        return;
      }
      const { data } = await sb.from("xp_events").select("amount,reason,created_at").eq("user_id", uid.current).gt("created_at", seen).order("created_at").limit(40);
      if (!data?.length) return;
      try { localStorage.setItem(SEEN, data[data.length - 1].created_at as string); } catch { /* ignore */ }
      const by = new Map<string, number>(); for (const r of data) by.set(r.reason as string, (by.get(r.reason as string) ?? 0) + (r.amount as number));
      [...by.entries()].slice(0, 3).forEach(([reason, amt], i) => setTimeout(() => push(amt, label(reason)), i * 700));
    } finally { busy.current = false; }
  }, [push]);
  useEffect(() => {
    const on = (e: Event) => { const d = (e as CustomEvent<{ amount: number; label: string }>).detail; if (d) push(d.amount, d.label); };
    const poke = () => { void check(); };
    const vis = () => { if (document.visibilityState === "visible") void check(); };
    window.addEventListener("xs-xp", on); window.addEventListener("xs-xp-check", poke); document.addEventListener("visibilitychange", vis);
    const iv = setInterval(() => { if (document.visibilityState === "visible") void check(); }, 20000);
    void check();
    return () => { window.removeEventListener("xs-xp", on); window.removeEventListener("xs-xp-check", poke); document.removeEventListener("visibilitychange", vis); clearInterval(iv); };
  }, [check, push]);
  useEffect(() => { const t = setTimeout(() => void check(), 1200); return () => clearTimeout(t); }, [path, check]);
  if (!pops.length) return null;
  return (<div aria-live="polite" className="pointer-events-none fixed inset-x-0 z-[120] flex flex-col items-center gap-2 px-4" style={{ bottom: "calc(env(safe-area-inset-bottom, 0px) + 92px)" }}>
    <style>{`@keyframes xp-pop{0%{transform:translateY(24px) scale(.8);opacity:0}12%{transform:translateY(0) scale(1.06);opacity:1}22%{transform:scale(1)}88%{opacity:1}100%{transform:translateY(-14px);opacity:0}}.xp-pop{animation:xp-pop 3.6s ease both}@media (prefers-reduced-motion:reduce){.xp-pop{animation:none}}`}</style>
    {pops.map((p) => (<div key={p.id} className="xp-pop flex items-center gap-3 rounded-2xl border-2 border-b-4 px-4 py-2.5" style={{ background: "#17130a", borderColor: "#FFC800", color: "#fff", boxShadow: "0 10px 30px rgba(0,0,0,.35)" }}>
      <span className="grid size-9 place-items-center rounded-full text-lg font-black" style={{ background: "#FFC800", color: "#3a2a00" }} aria-hidden>{p.amount ? "⚡" : "i"}</span>
      {p.amount ? <span className="leading-tight"><span className="block text-xl font-black" style={{ color: "#FFC800" }}>+{p.amount} XP added</span><span className="block text-xs font-bold" style={{ color: "#e9e6da" }}>{p.label}</span></span> : <span className="max-w-[16rem] text-sm font-bold leading-snug">{p.label}</span>}</div>))}
  </div>);
}
