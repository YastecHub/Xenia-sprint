"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Bee } from "@/components/Bee";
import { Icon } from "@/components/Icons";
import { FreezeIcon } from "@/components/FreezeIcon";
import { StreakMilestone } from "@/components/StreakMilestone";

type Ev =
  | { kind: "saved"; days: number; streak: number; freezes: number }
  | { kind: "broken"; lost: number; freezes: number }
  | { kind: "restored"; what: "freeze" | "streak" | "both"; streak: number; freezes: number }
  | { kind: "milestone"; milestone: number; streak: number; freezes: number; earned: boolean };

const LINE: Record<number, string> = {
  3: "Three days in a row. A habit is starting.",
  7: "One full week. Keep it going.",
  14: "Two weeks without a break.",
  30: "A whole month of showing up. That is real discipline.",
  50: "Fifty days. Very few people get this far.",
  75: "Seventy-five days. You are building something lasting.",
  100: "One hundred days. Outstanding.",
  150: "One hundred and fifty days. Unstoppable.",
  200: "Two hundred days. This is who you are now.",
  250: "Two hundred and fifty days of steady work.",
  300: "Three hundred days. Nearly a full year.",
  365: "A full year. Remarkable.",
  500: "Five hundred days. Legendary.",
  730: "Two years. Few get here.",
  1000: "One thousand days. The top of the ladder.",
};

/** Full-screen streak moments: a milestone (3, 7, 14, 30 ... days) or a freeze that just saved your streak. Checked when the app opens and after each lesson. */
export function StreakCelebration() {
  const [ev, setEv] = useState<Ev | null>(null);
  const [name, setName] = useState("");
  const busy = useRef(false);
  const path = usePathname();
  const last = useRef(0);
  const prevPath = useRef("");
  const check = useCallback(async (force = false) => {
    if (busy.current) return;
    // Opening, switching pages and refocusing all ask; one answer a minute is plenty. A finished lesson or a tap on Continue always asks.
    if (!force && Date.now() - last.current < 60000) return;
    last.current = Date.now();
    busy.current = true;
    try {
      const { data } = await supabaseBrowser().rpc("streak_celebration");
      if (data && typeof data === "object") setEv(data as Ev);
    } finally { busy.current = false; }
  }, []);
  /* ?streakPreview=freeze|streak|both shows the restored screen without touching anything. */
  const preview = useRef<string | null>(null);
  useEffect(() => {
    const p = new URLSearchParams(location.search).get("streakPreview");
    if (p === "freeze" || p === "streak" || p === "both") { preview.current = p; setEv({ kind: "restored", what: p, streak: 5, freezes: p === "streak" ? 1 : 2 }); }
  }, []);
  useEffect(() => { if (preview.current) return; const fromLesson = prevPath.current.startsWith("/lesson"); prevPath.current = path ?? ""; void check(fromLesson); }, [path, check]);
  useEffect(() => { void supabaseBrowser().auth.getUser().then(async ({ data }) => { if (!data.user) return; const { data: p } = await supabaseBrowser().from("profiles").select("display_name").eq("id", data.user.id).maybeSingle(); setName((p?.display_name as string) ?? ""); }); }, []);
  useEffect(() => {
    const on = () => { if (document.visibilityState === "visible") void check(); };
    window.addEventListener("focus", on); document.addEventListener("visibilitychange", on);
    return () => { window.removeEventListener("focus", on); document.removeEventListener("visibilitychange", on); };
  }, [check]);
  useEffect(() => {
    if (!ev) return;
    const prev = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [ev]);
  if (!ev || typeof document === "undefined") return null;
  const done = () => {
    const m = ev.kind === "milestone" ? ev.milestone : 0;
    setEv(null);
    if (preview.current) return;
    void supabaseBrowser().rpc("streak_ack", { p_milestone: m }).then(() => check(true));
  };
  if (ev.kind === "restored") {
    const f = ev.what === "freeze" || ev.what === "both", st = ev.what === "streak" || ev.what === "both";
    const title = ev.what === "both" ? "Streak and freeze restored" : st ? "Streak restored" : "Streak freeze restored";
    const line = ev.what === "both" ? `The app was very busy yesterday and your streak was cut short and a freeze was used. We have put both back. Your streak is ${ev.streak}.`
      : st ? `The app was very busy yesterday and your streak was cut short. We have put it back. Your streak is ${ev.streak}.`
      : "The app was very busy yesterday and a streak freeze was used up. We have given it back to you.";
    return createPortal(
      <div className="sc-overlay" role="dialog" aria-modal="true" aria-label={title}>
        <div className="sc-glow" aria-hidden="true" />
        <div className="sc-body">
          <Bee pose="celebrate" size={150} />
          {st ? (<div className="sc-count"><span className="sc-flame"><Icon name="fire" size={92} /></span><span className="sc-num">{ev.streak}</span></div>) : <FreezeIcon size={64} className="sc-freeze" />}
          <h1 className="sc-title">{title}</h1>
          <p className="sc-line">{line}</p>
          <div className="sc-freeze-note">
            <FreezeIcon size={22} />
            <span>{f ? `You have ${ev.freezes} streak freeze${ev.freezes === 1 ? "" : "s"} ready.` : `${ev.freezes} freeze${ev.freezes === 1 ? "" : "s"} ready. You earn one for every 7 days in a row.`}</span>
          </div>
          <button type="button" className="sc-go" onClick={done} aria-label="Continue" autoFocus><Icon name="check" size={34} /></button>
        </div>
      </div>, document.body);
  }
  if (ev.kind === "broken") return createPortal(
    <div className="sc-overlay sc-sad" role="dialog" aria-modal="true" aria-label="Streak ended">
      <div className="sc-glow sc-glow-dim" aria-hidden="true" />
      <div className="sc-body">
        <div className="sc-drop"><Bee pose="sleep" size={150} /></div>
        <div className="sc-count sc-out">
          <span className="sc-flame sc-flame-out"><Icon name="fire" size={92} /></span>
          <span className="sc-num sc-num-out">{ev.lost}</span>
        </div>
        <h1 className="sc-title">Streak ended</h1>
        <p className="sc-line">Your {ev.lost}-day streak ran out. It happens to everyone. A new one starts with a single quiz today.</p>
        <div className="sc-freeze-note">
          <FreezeIcon size={22} />
          <span>{ev.freezes > 0 ? `You still have ${ev.freezes} streak freeze${ev.freezes === 1 ? "" : "s"} for next time.` : "Earn a streak freeze for every 7 days in a row. It covers a missed day."}</span>
        </div>
        <button type="button" className="sc-go" onClick={done} aria-label="Start again" autoFocus><Icon name="check" size={34} /></button>
      </div>
    </div>, document.body);
  const mile = ev as Ev;
  if (mile.kind === "milestone") return createPortal(<StreakMilestone streak={mile.streak} username={name} earned={mile.earned} freezes={mile.freezes} onDone={done} />, document.body);
  const saved = ev.kind === "saved";
  return createPortal(
    <div className="sc-overlay" role="dialog" aria-modal="true" aria-label={saved ? "Streak saved" : `${ev.streak} day streak`}>
      <div className="sc-glow" aria-hidden="true" />
      <div className="sc-body">
        <Bee pose={saved ? "encourage" : "celebrate"} size={150} />
        {saved ? <FreezeIcon size={64} className="sc-freeze" /> : (
          <div className="sc-count">
            <span className="sc-flame"><Icon name="fire" size={92} /></span>
            <span className="sc-num">{ev.streak}</span>
          </div>)}
        <h1 className="sc-title">{saved ? "Streak saved" : "day streak"}</h1>
        <p className="sc-line">
          {saved
            ? `A streak freeze covered ${ev.days === 1 ? "the day" : `${ev.days} days`} you missed. Your streak is still ${ev.streak}.`
            : LINE[ev.milestone] ?? "Keep going."}
        </p>
        <div className="sc-freeze-note">
          <FreezeIcon size={22} />
          <span>
            {saved
              ? `${ev.freezes} freeze${ev.freezes === 1 ? "" : "s"} left. You earn one for every 7 days in a row.`
              : ev.earned
                ? "You earned a streak freeze. It saves your streak if you miss one day. You can hold 2."
                : ev.freezes > 0
                  ? `You have ${ev.freezes} streak freeze${ev.freezes === 1 ? "" : "s"} ready.`
                  : "Reach 7 days in a row to earn a streak freeze."}
          </span>
        </div>
        <button type="button" className="sc-go" onClick={done} aria-label="Continue" autoFocus><Icon name="check" size={34} /></button>
      </div>
    </div>, document.body);
}
