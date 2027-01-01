"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { sfx } from "@/lib/sfx";
import { Icon } from "@/components/Icons";
import { Bee } from "@/components/Bee";
import { supabaseBrowser } from "@/lib/supabase/client";

type Pop = { id: number; amount: number; label: string };
const SEEN = "xs-xp-seen";
const LABEL: Record<string, string> = {
  section_done: "Section studied", video_done: "Video watched", exam_done: "Mock exam finished", slides_done: "Slide deck studied", cards_done: "Flashcards reviewed", practice_done: "Practice test",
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
    try { sfx.pop(); } catch { /* no sound */ }
    setTimeout(() => setPops((p) => p.filter((x) => x.id !== id)), 3400);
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
    const iv = setInterval(() => { if (document.visibilityState === "visible") void check(); }, 60000);   // earning XP and changing page already check at once
    void check();
    return () => { window.removeEventListener("xs-xp", on); window.removeEventListener("xs-xp-check", poke); document.removeEventListener("visibilitychange", vis); clearInterval(iv); };
  }, [check, push]);
  useEffect(() => { const t = setTimeout(() => void check(), 1200); return () => clearTimeout(t); }, [path, check]);
  if (!pops.length) return null;
  return (<div aria-live="polite" role="status" style={{ top: "calc(env(safe-area-inset-top, 0px) + 5rem)" }} className="pointer-events-none fixed inset-x-0 z-[120] flex flex-col items-center gap-2 px-4">
    <style>{`@keyframes xpt{0%{transform:translateY(-26px) scale(.7);opacity:0}14%{transform:translateY(0) scale(1.1);opacity:1}26%{transform:scale(.97)}36%{transform:scale(1)}86%{opacity:1;transform:scale(1)}100%{transform:translateY(-12px) scale(.96);opacity:0}}
@keyframes xpbolt{0%,100%{transform:rotate(0) scale(1)}25%{transform:rotate(-14deg) scale(1.2)}55%{transform:rotate(10deg) scale(1.1)}}
@keyframes xpshine{0%{transform:translateX(-120%)}40%,100%{transform:translateX(220%)}}
.xpt{animation:xpt 3.4s cubic-bezier(.2,1.3,.4,1) both}.xpt-b{display:inline-block;animation:xpbolt 1s ease-in-out .25s 2}.xpt-s{position:absolute;inset:0;width:40%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.65),transparent);animation:xpshine 1.6s ease-out .2s both}
@media (prefers-reduced-motion:reduce){.xpt,.xpt-b,.xpt-s{animation:none}}`}</style>
    {pops.map((p) => (<div key={p.id} className="xpt relative overflow-hidden rounded-2xl border-2 border-b-4 border-gold bg-gold-soft px-6 py-3 text-center text-gold-deep shadow-lg" style={{ minWidth: 180, maxWidth: "min(20rem, 92vw)" }}>
      <span className="xpt-s" aria-hidden />
      {p.amount ? <div className="flex items-center justify-center gap-3"><Bee pose="cheer" size={56} still /><div><div className="flex items-center justify-center gap-1 text-3xl font-black"><span className="xpt-b"><Icon name="bolt" size={28} /></span>+{p.amount} XP</div><div className="text-xs font-black uppercase tracking-widest">{p.label}</div></div></div>
        : <div className="text-sm font-black leading-snug">{p.label}</div>}</div>))}
  </div>);
}
