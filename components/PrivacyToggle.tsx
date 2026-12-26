"use client";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useCallback, useEffect, useState, useTransition } from "react";
import { setLeaderboardVisibilityAction, setGeneralVisibilityAction, setPrivateAccountAction, setLeagueVisibilityAction, setFeedSharingAction } from "@/app/(app)/actions";

/** Saves immediately on tap, so the choice survives a refresh without pressing "Save changes". */
export function PrivacyToggle({ initial }: { initial: boolean }) {
  const [on, setOn] = useState(initial);
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  function flip(next: boolean) {
    setOn(next); setErr("");
    start(async () => {
      const ok = await setLeaderboardVisibilityAction(next);
      if (!ok) { setOn(!next); setErr("Could not save. Check your connection and try again."); }
    });
  }
  return (
    <div>
      <label className="flex items-center justify-between gap-4 font-bold">
        <span>Show me on class leaderboards<span className="block text-xs text-muted font-semibold">{on ? "Classmates can see your name and XP on your class boards." : "Classmates cannot see you on class boards. You still see the board and your own place on it."}</span></span>
        <input type="checkbox" checked={on} disabled={pending} onChange={(e) => flip(e.target.checked)} className="size-7 accent-[#d9a600] shrink-0" />
      </label>
      {err && <p className="mt-2 text-sm font-bold text-bad" role="alert">{err}</p>}
    </div>
  );
}

/** Private account: off by default; people who open a private profile see only a lock. */
export function PrivateAccountToggle({ initial }: { initial: boolean }) {
  const [on, setOn] = useState(initial); const [err, setErr] = useState(""); const [pending, start] = useTransition();
  function flip(next: boolean) { setOn(next); setErr(""); start(async () => { const ok = await setPrivateAccountAction(next); if (!ok) { setOn(!next); setErr("Could not save. Check your connection and try again."); } }); }
  return (<div><label className="flex items-center justify-between gap-4 font-bold"><span>Private account<span className="block text-xs text-muted font-semibold">{on ? "Only your name and picture are visible." : "Anyone in the app can view your profile and follow you."}</span></span>
    <input type="checkbox" checked={on} disabled={pending} onChange={(e) => flip(e.target.checked)} className="size-7 accent-[#d9a600] shrink-0" /></label>
    {err && <p className="mt-2 text-sm font-bold text-bad" role="alert">{err}</p>}</div>);
}

/** Time as "1d 04h 09m 30s". */
const clock = (t: number) => `${Math.floor(t / 86400)}d ${String(Math.floor(t / 3600) % 24).padStart(2, "0")}h ${String(Math.floor(t / 60) % 60).padStart(2, "0")}m ${String(t % 60).padStart(2, "0")}s`;

/** Separate choice for the general (all learners) leaderboard. The clock counts while you are hidden; past 3 days in a month rules out that month's prize. */
export function GeneralBoardToggle({ initial }: { initial: boolean }) {
  const [on, setOn] = useState(initial); const [err, setErr] = useState(""); const [pending, start] = useTransition();
  const [t, setT] = useState<{ seconds: number; max: number; hidden: boolean; at: number } | null>(null);
  const [now, setNow] = useState(0);
  const load = useCallback(() => { void supabaseBrowser().rpc("my_hidden_time").then(({ data }) => { if (data) { const at = Date.now(); setT({ ...(data as { seconds: number; max: number; hidden: boolean }), at }); setNow(at); } }); }, []);
  useEffect(load, [load]);
  const running = !!t?.hidden;
  useEffect(() => { if (!running) return; const i = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(i); }, [running]);
  const used = t ? t.seconds + (t.hidden ? Math.max(0, Math.floor((now - t.at) / 1000)) : 0) : 0;
  const over = !!t && used > t.max;
  function flip(next: boolean) {
    if (!next && over && !window.confirm("You have already been hidden for more than 3 days this month, so you cannot win this month's prize. Hide anyway?")) return;
    setOn(next); setErr(""); start(async () => { const ok = await setGeneralVisibilityAction(next); if (!ok) { setOn(!next); setErr("Could not save. Check your connection and try again."); } load(); }); }
  return (<div><label className="flex items-center justify-between gap-4 font-bold"><span>Show me on the general leaderboard<span className="block text-xs text-muted font-semibold">{on ? "Everyone in your league can see your name and XP." : "You are hidden from the general leaderboard. The clock below is counting."}</span></span>
    <input type="checkbox" checked={on} disabled={pending} onChange={(e) => flip(e.target.checked)} className="size-7 accent-[#d9a600] shrink-0" /></label>
    {t && <div className="mt-3 space-y-1.5">
      <div className="flex items-baseline justify-between gap-3"><span className="text-xs font-black text-muted">{running ? "Time hidden, counting" : "Time hidden this month"}</span><span className={`font-black tabular-nums ${over ? "text-bad" : "text-gold-deep"}`}>{clock(used)}</span></div>
      <div className="h-2.5 rounded-full bg-line overflow-hidden" role="progressbar" aria-label="Hidden time used out of 3 days" aria-valuemin={0} aria-valuemax={t.max} aria-valuenow={Math.min(used, t.max)}><div className={`h-full rounded-full ${over ? "bg-bad" : "bg-gold"}`} style={{ width: `${Math.min(100, (used / t.max) * 100)}%` }} /></div>
      <p className={`text-xs font-black ${over ? "text-bad" : "text-muted"}`}>{over ? "Past 3 days: you cannot win this month's prize." : "Maximum 3 days a month to stay in the prize."}</p></div>}
    {err && <p className="mt-2 text-sm font-bold text-bad" role="alert">{err}</p>}</div>);
}

/** Whether your league badge shows next to your name on class boards. On by default. */
export function LeagueBadgeToggle({ initial }: { initial: boolean }) {
  const [on, setOn] = useState(initial); const [err, setErr] = useState(""); const [pending, start] = useTransition();
  function flip(next: boolean) { setOn(next); setErr(""); start(async () => { const ok = await setLeagueVisibilityAction(next); if (!ok) { setOn(!next); setErr("Could not save. Check your connection and try again."); } }); }
  return (<div><label className="flex items-center justify-between gap-4 font-bold"><span>Show my league next to my name<span className="block text-xs text-muted font-semibold">{on ? "Classmates see your league badge on class boards." : "Your league badge is hidden."}</span></span>
    <input type="checkbox" checked={on} disabled={pending} onChange={(e) => flip(e.target.checked)} className="size-7 accent-[#d9a600] shrink-0" /></label>
    {err && <p className="mt-2 text-sm font-bold text-bad" role="alert">{err}</p>}</div>);
}

/** Whether people need your permission before adding you to a group. Off by default, so anyone can add anyone. */
export function GroupAddToggle({ initial }: { initial: boolean }) {
  const [on, setOn] = useState(initial); const [err, setErr] = useState(""); const [pending, start] = useTransition();
  function flip(next: boolean) { setOn(next); setErr(""); start(async () => { const { data, error } = await supabaseBrowser().rpc("set_group_add_approval", { p_on: next }); if (error || data !== true) { setOn(!next); setErr("Could not save. Check your connection and try again."); } }); }
  return (<div><label className="flex items-center justify-between gap-4 font-bold"><span>Ask me before adding me to a group<span className="block text-xs text-muted font-semibold">{on ? "People must send you a request first. You choose whether to join." : "Anyone can add you to a group without asking."}</span></span>
    <input type="checkbox" checked={on} disabled={pending} onChange={(e) => flip(e.target.checked)} className="size-7 accent-[#d9a600] shrink-0" /></label>
    {err && <p className="mt-2 text-sm font-bold text-bad" role="alert">{err}</p>}</div>);
}

/** Whether finished lessons and new achievements appear on your followers' feeds. On by default. */
export function FeedShareToggle({ initial }: { initial: boolean }) {
  const [on, setOn] = useState(initial); const [err, setErr] = useState(""); const [pending, start] = useTransition();
  function flip(next: boolean) { setOn(next); setErr(""); start(async () => { const ok = await setFeedSharingAction(next); if (!ok) { setOn(!next); setErr("Could not save. Check your connection and try again."); } }); }
  return (<div><label className="flex items-center justify-between gap-4 font-bold"><span>Show my achievements on the feed<span className="block text-xs text-muted font-semibold">{on ? "People who follow you see your new achievements and finished lessons on their feed." : "Your achievements and finished lessons are not shown on anyone's feed."}</span></span>
    <input type="checkbox" checked={on} disabled={pending} onChange={(e) => flip(e.target.checked)} className="size-7 accent-[#d9a600] shrink-0" /></label>
    {err && <p className="mt-2 text-sm font-bold text-bad" role="alert">{err}</p>}</div>);
}
