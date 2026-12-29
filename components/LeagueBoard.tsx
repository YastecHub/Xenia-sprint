"use client";
import { Gem, Gold } from "@/components/Currency";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Icon } from "@/components/Icons";
import { LEAGUES, leagueTarget } from "@/lib/league";
import { MonthLeft } from "@/components/MonthLeft";
import { LeagueShield } from "@/components/LeagueShield";
import { usePrizeNudge, PrizeNudgeBubble } from "@/components/PrizeNudge";
import { PlanBadge, SeenTag } from "@/components/PaidTag";
import { Avatar } from "@/components/Avatar";
import { StatusAvatar, StatusSheet } from "@/components/StatusBadge";
import { supabaseBrowser } from "@/lib/supabase/client";

type Me = { tier: number; xp?: number; week_xp: number; target: number; demote_line?: number; rank: number; size: number; ends_at: string };
type Racer = { rank: number; name: string; username: string | null; tier: number; school: string | null; avatar: string | null; xp: number; score?: number | null; accuracy: number | null; secs: number | null; is_me: boolean; hidden?: boolean };
type Row = { rank: number; name: string; username?: string | null; avatar: string | null; xp: number; is_me: boolean; hidden?: boolean; status?: string | null; school?: string | null };
const left = (iso: string) => { const ms = Math.max(0, new Date(iso).getTime() - Date.now()); const d = Math.floor(ms / 86400000), h = Math.floor((ms % 86400000) / 3600000); return d > 0 ? `${d} ${d === 1 ? "DAY" : "DAYS"}` : `${h} ${h === 1 ? "HOUR" : "HOURS"}`; };
const Arrow = ({ up }: { up: boolean }) => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden style={{ transform: up ? "none" : "rotate(180deg)" }}><path d="M12 3 3 13h5.5v8h7v-8H21z" /></svg>;
export const Medal = ({ rank }: { rank: number }) => { const [a, b, c] = [["#FFE58A", "#F5B800", "#B98300"], ["#F1F4F8", "#B8C2CF", "#7C8896"], ["#FFD2A8", "#E08A3C", "#A55A1C"]][rank - 1];
  return <svg width="30" height="36" viewBox="0 0 34 40" role="img" aria-label={`Rank ${rank}`}><path d="M8 0h8l3 14h-8zM26 0h-8l-3 14h8z" fill={c} opacity=".55" /><circle cx="17" cy="25" r="13" fill={c} /><circle cx="17" cy="24" r="12" fill={b} /><circle cx="17" cy="24" r="9" fill={a} /><text x="17" y="29" textAnchor="middle" fontSize="14" fontWeight="900" fill={c}>{rank}</text></svg>; };

/** Your weekly league: the ten league badges, time left, and everyone in your league with the promotion and demotion zones. */
export function LeagueBoard() {
  const [me, setMe] = useState<Me | null>(null);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [pick, setPick] = useState(false);
  const [race, setRace] = useState<Racer[]>([]);
  const [view, setView] = useState<"all" | "league">("all");
  const [speeds, setSpeeds] = useState<Record<string, number>>({});
  const router = useRouter();
  const nudge = usePrizeNudge();
  const [raceReady, setRaceReady] = useState(false);
  useEffect(() => { let on = true; const sb = supabaseBrowser();
    sb.rpc("league_me").then((r) => { if (on && r.data) setMe(r.data as Me); });
    sb.rpc("league_board").then((r) => { if (on) setRows((r.data ?? []) as Row[]); });
    sb.rpc("month_board").then((r) => { if (on) setRace((r.data ?? []) as Racer[]); setRaceReady(true); });
    sb.rpc("week_speeds").then((r) => { if (on && r.data) setSpeeds(r.data as Record<string, number>); });
    return () => { on = false; }; }, []);
  if (!me || !rows) return <div className="space-y-3" aria-busy="true"><div className="skel h-24" /><div className="skel h-64" /></div>;
  const L = LEAGUES[me.tier], n = rows.length, total = me.xp ?? me.week_xp, nextL = LEAGUES[me.tier + 1];
  const top = me.tier >= LEAGUES.length - 1;
  const zoneAt = top ? -1 : (() => { const k = rows.findIndex((r) => r.xp < me.target); return k; })(); // first row under the target
  const mine = rows.find((r) => r.is_me);
  const games = (<div className="flex gap-2">
    <Link href="/lobby" aria-label="Lobby games" className="grid size-10 place-items-center overflow-hidden rounded-xl active:scale-95 transition-transform" style={{ background: "linear-gradient(135deg,#FF86B8,#FF4B91)" }}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/quiz/friends.png" alt="" className="size-8 object-contain" /></Link>
    <Link href="/match" aria-label="Match Madness" className="grid size-10 place-items-center rounded-xl text-white active:scale-95 transition-transform" style={{ background: "linear-gradient(#ff6a5c,#e8392b)" }}><Icon name="cards" size={20} /></Link>
  </div>);
  const strip = (<div className="space-y-2">
    <Link href="/prizes" onClick={nudge.tapped} className="relative flex items-center gap-2.5 rounded-xl bg-snow px-3 py-2 active:opacity-80">{nudge.show && <PrizeNudgeBubble />}
      <Medal rank={1} /><span className="min-w-0 flex-1 text-sm font-black leading-tight">Top 3 this month win prizes<MonthLeft /></span><span className="set-chev" aria-hidden /></Link>
    <div className="seg" role="tablist" aria-label="Board">{([["all", "Everyone"], ["league", "My league"]] as const).map(([k, t]) => (
      <button key={k} type="button" role="tab" aria-selected={view === k} onClick={() => setView(k)} className={view === k ? "on" : ""}>{t}</button>))}</div>
  </div>);
  const month = new Date().toLocaleDateString("en-GB", { month: "long", timeZone: "Africa/Lagos" });
  if (view === "all") return (<section aria-label="Everyone" className="space-y-3"><div className="flex items-center justify-between gap-3 pt-1"><h1 className="text-2xl">Leaderboard</h1>{games}</div>{strip}
    <p className="text-[11px] font-bold text-muted text-center">Ranked by XP earned in {month}.</p>
    <ol className="-mx-1">{race.map((x) => (<li key={x.rank}>
      <Link href={x.is_me || !x.username ? "/profile" : `/u/${x.username}`} className="flex items-center gap-2.5 rounded-2xl px-3 py-2" style={x.is_me ? { background: "color-mix(in srgb, var(--color-info) 16%, transparent)", boxShadow: "inset 0 0 0 2px color-mix(in srgb, var(--color-info) 45%, transparent)" } : undefined}>
        <span className="grid w-9 shrink-0 place-items-center">{x.rank <= 3 && x.xp > 0 ? <Medal rank={x.rank} /> : <span className="font-black text-muted">{x.rank}</span>}</span>
        <Avatar avatar={x.avatar} name={x.name} size={44} plain />
        <span className="min-w-0 flex-1"><span className="flex min-w-0 items-center gap-1.5"><span className="truncate font-black">{x.name}{x.is_me ? " (you)" : ""}</span>{x.hidden && <span className="shrink-0 rounded-md border border-line bg-snow px-1.5 text-[10px] font-black uppercase leading-4 text-muted">Hidden</span>}</span>{x.school && <span className="block truncate text-[11px] font-bold text-muted">{x.school}</span>}</span>
        <LeagueShield league={LEAGUES[x.tier] ?? LEAGUES[0]} size={28} label={`${(LEAGUES[x.tier] ?? LEAGUES[0]).name} league`} />
        <span className="w-20 shrink-0 text-right"><span className="block"><PlanBadge username={x.username} name={x.name} /></span><span className="block font-black tabular-nums">{x.score != null ? Math.round(x.score) : x.xp} XP</span>{x.score != null && Math.round(x.score) > x.xp && <span className="block text-[11px] font-bold text-ok-dark tabular-nums">+{Math.round(x.score) - x.xp} bonus</span>}<span className="block"><SeenTag username={x.username} name={x.name} /></span></span>
      </Link></li>))}</ol>
    {raceReady && race.length === 0 && <p className="text-center font-bold text-muted py-6">No learners to show yet.</p>}
  </section>);
  return (<section aria-label="Your league">
    <div className="space-y-3 pt-1 pb-2">
    {strip}
    <div className="flex items-center justify-between gap-3"><div><h1 className="text-2xl leading-tight">{L.name} League</h1><div className="text-xs font-bold text-muted">{left(me.ends_at)} until the next promotion check</div></div>{games}</div>
    <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1" role="list" aria-label="Leagues">
      {LEAGUES.map((l, i) => <div key={l.key} role="listitem" className="shrink-0 grid justify-items-center gap-0.5"><span className="relative"><LeagueShield league={l} size={i === me.tier ? 56 : 42} locked={i > me.tier} />{i > me.tier && <span className="absolute inset-0 grid place-items-center text-[#6b7280]" aria-label="Locked"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M7 10V8a5 5 0 0 1 10 0v2h1a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zm2 0h6V8a3 3 0 0 0-6 0z" /></svg></span>}</span>{i <= me.tier && <span className={`text-[11px] font-black ${i === me.tier ? "text-ink" : "text-muted"}`}>{l.name}</span>}</div>)}
    </div>
    </div>
    <div className="space-y-1.5 rounded-xl bg-snow px-3 py-2.5">
      <div className="flex items-baseline justify-between gap-2 text-sm font-black"><span className="tabular-nums">{total.toLocaleString()} XP</span>{!top && nextL ? <span className="text-xs font-bold text-muted tabular-nums">{Math.max(0, me.target - total).toLocaleString()} to {nextL.name}</span> : <span className="text-xs font-bold text-muted">Top league</span>}</div>
      {!top && <div className="h-1.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuemin={0} aria-valuemax={me.target} aria-valuenow={Math.min(total, me.target)}><div className="h-full rounded-full bg-gold" style={{ width: `${Math.min(100, Math.round((total / me.target) * 100))}%` }} /></div>}
      {me.tier > 0 && (me.demote_line ?? 0) > 0 && (() => { const need = me.demote_line ?? 0, got = me.xp != null ? me.week_xp : 0, ok = got >= need; return (
        <div className="flex items-center justify-between gap-2 border-t border-line pt-1.5 text-xs font-black"><span className={ok ? "text-ok-dark" : "text-bad-dark"}>{ok ? "Safe this week" : "Earn more to stay"}</span><span className="tabular-nums text-muted">{Math.min(got, need)} / {need} XP this week</span></div>); })()}
      <p className="text-[11px] font-bold leading-snug text-muted">Total XP sets your league and never resets. Reach the line and be active this week to move up. Earn too little in a week and you drop one league.</p>
    </div>
    <ol className="-mx-1 pt-2" aria-label="League standings">
      {rows.map((r) => (<li key={r.rank}>
        {!top && zoneAt >= 0 && r.rank === rows[zoneAt].rank && <div className="my-2 flex items-center gap-2 text-[11px] font-black uppercase tracking-wide text-muted"><span className="h-px flex-1 bg-line" />Next league at {me.target} XP<span className="h-px flex-1 bg-line" /></div>}
        <div id={r.is_me ? "lb-me" : undefined} className="flex items-center gap-3 px-3 py-2.5 rounded-2xl cursor-pointer active:scale-[.99] transition-transform" onClick={() => router.push(r.is_me ? "/profile" : `/u/${r.username}`)} role="link" tabIndex={0} onKeyDown={(e) => { if (e.key === "Enter") router.push(r.is_me ? "/profile" : `/u/${r.username}`); }} aria-label={`Open ${r.is_me ? "your" : r.name + "'s"} profile`} style={r.is_me ? { background: "color-mix(in srgb, var(--color-info) 16%, transparent)", boxShadow: "inset 0 0 0 2px color-mix(in srgb, var(--color-info) 45%, transparent)" } : undefined}>
          <span className="w-9 grid place-items-center shrink-0">{r.rank <= 3 ? <Medal rank={r.rank} /> : <span className={`font-black ${!top && r.xp >= me.target ? "text-ok" : "text-muted"}`}>{r.rank}</span>}</span>
          {r.is_me ? <button type="button" onClick={(e) => { e.stopPropagation(); setPick(true); }} aria-label="Set your status" className="rounded-full active:scale-95 transition-transform"><StatusAvatar avatar={r.avatar} name={r.name} status={r.status} size={48} mine /></button> : <StatusAvatar avatar={r.avatar} name={r.name} status={r.status} size={48} />}
          <span className="flex-1 min-w-0"><span className="flex min-w-0 items-center gap-1.5"><span className="truncate font-black">{r.name}{r.is_me ? " (you)" : ""}</span>{r.hidden && <span className="shrink-0 rounded-md border border-line bg-snow px-1.5 text-[10px] font-black uppercase leading-4 text-muted">Hidden</span>}</span>{r.school && <span className="block truncate text-[11px] font-bold leading-tight text-muted">{r.school}</span>}</span>
          <span className="shrink-0 text-right"><span className="block"><PlanBadge username={r.username} name={r.name} /></span><span className="block font-black tabular-nums text-muted">{r.xp} XP</span><span className="block"><SeenTag username={r.username} name={r.name} /></span>{r.username && speeds[r.username] != null && <span className="block text-[11px] font-bold text-muted tabular-nums">{speeds[r.username]}s avg</span>}</span>
        </div></li>))}
    </ol>
    {n === 0 && <p className="text-center font-bold text-muted py-6">No one in your league has earned XP yet.</p>}
    {pick && mine && <StatusSheet avatar={mine.avatar} name={mine.name} current={mine.status ?? null} onClose={() => setPick(false)} onSaved={(s) => setRows((o) => (o ?? []).map((x) => x.is_me ? { ...x, status: s } : x))} />}
  </section>);
}
