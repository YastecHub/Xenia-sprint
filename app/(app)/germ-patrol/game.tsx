"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { sfx } from "@/lib/sfx";
import { createGame, STAGES, MAX_AMMO, type Game, type Hud, type Phase } from "@/lib/germ/engine";

type Mod = { id: string; code: string; title: string };
type Q = { id: string; stem: string; options: { id: string; text: string }[] };
const START: Hud = { hp: 100, ammo: MAX_AMMO, fuel: 100, score: 0, stage: 0, left: 0, boss: null, power: 0 };
const Bar = ({ v, color, label }: { v: number; color: string; label: string }) => (
  <div className="flex items-center gap-2"><span className="w-12 text-[11px] font-black uppercase">{label}</span><span className="h-3 w-28 overflow-hidden rounded-full bg-black/50"><span className="block h-full" style={{ width: `${v}%`, background: color }} /></span></div>);

export function GermPatrol({ modules }: { modules: Mod[] }) {
  const router = useRouter();
  const canvas = useRef<HTMLCanvasElement>(null), game = useRef<Game | null>(null);
  const [ready, setReady] = useState(false);
  const [hud, setHud] = useState<Hud>(START);
  const [phase, setPhase] = useState<Phase>("title");
  const [mod, setMod] = useState(modules[0]?.id ?? "");
  const [ask, setAsk] = useState<{ q: Q; picked?: string; correct?: string; why?: string | null } | null>(null);
  const [failed, setFailed] = useState(false);
  const deck = useRef<{ mod: string; qs: Q[] }>({ mod: "", qs: [] });
  const stick = useRef<{ id: number; x: number; y: number } | null>(null);
  const [knob, setKnob] = useState<{ x: number; y: number; dx: number; dy: number } | null>(null);
  const asking = useRef(false);
  useEffect(() => setReady(true), []);
  useEffect(() => {
    if (!ready || !canvas.current) return;
    try {
      game.current = createGame(canvas.current, setHud, setPhase, (s) => { if (s === "shot") sfx.pop(); else if (s === "hurt") sfx.wrong(); else if (s === "clear") sfx.win(); else if (s === "lose") sfx.finish(); });
    } catch { setFailed(true); }
    return () => { game.current?.dispose(); game.current = null; };
  }, [ready]);

  const reload = useCallback(async () => {
    const g = game.current; if (!g || asking.current) return;
    asking.current = true; g.pause();
    if (deck.current.mod !== mod || !deck.current.qs.length) {
      const { data } = await supabaseBrowser().rpc("cbt_paper", { p_module: mod, p_count: 40 });
      deck.current = { mod, qs: (data as Q[] | null) ?? [] };
    }
    const q = deck.current.qs.shift();
    if (!q) { g.reload(true); g.resume(); asking.current = false; return; }   // no questions for this course: do not stop the game
    setAsk({ q });
  }, [mod]);
  const answer = async (id: string) => {
    if (!ask || ask.picked) return;
    setAsk({ ...ask, picked: id });
    const { data } = await supabaseBrowser().rpc("cbt_mark", { p_module: mod, p_answers: { [ask.q.id]: id } });
    const m = (data as { correct: string; why: string | null }[] | null)?.[0];
    const right = m?.correct === id;
    if (right) sfx.correct(); else sfx.wrong();
    setAsk({ ...ask, picked: id, correct: m?.correct ?? "", why: m?.why });
  };
  const carryOn = () => { if (!ask) return; game.current?.reload(!!ask.correct && ask.correct === ask.picked); setAsk(null); asking.current = false; game.current?.resume(); };
  useEffect(() => { if (phase === "playing" && hud.ammo === 0) void reload(); }, [phase, hud.ammo, reload]);
  useEffect(() => { const f = () => { if (document.hidden) game.current?.pause(); }; document.addEventListener("visibilitychange", f); return () => document.removeEventListener("visibilitychange", f); }, []);
  useEffect(() => {
    const down = new Set<string>();
    const apply = () => { const g = game.current; if (!g) return; g.input.x = (down.has("d") || down.has("arrowright") ? 1 : 0) - (down.has("a") || down.has("arrowleft") ? 1 : 0); g.input.y = down.has("w") || down.has("arrowup") ? 1 : 0; g.input.fire = down.has(" "); };
    const kd = (e: KeyboardEvent) => { const k = e.key.toLowerCase(); if (k === "r") void reload(); down.add(k); apply(); if (k === " " || k.startsWith("arrow")) e.preventDefault(); };
    const ku = (e: KeyboardEvent) => { down.delete(e.key.toLowerCase()); apply(); };
    window.addEventListener("keydown", kd); window.addEventListener("keyup", ku);
    return () => { window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku); };
  }, [reload]);

  const move = (e: React.PointerEvent) => {
    const s = stick.current, g = game.current; if (!s || !g || e.pointerId !== s.id) return;
    let dx = e.clientX - s.x, dy = e.clientY - s.y; const d = Math.hypot(dx, dy), R = 56; if (d > R) { dx *= R / d; dy *= R / d; }
    g.input.x = dx / R; g.input.y = -dy / R; setKnob({ x: s.x, y: s.y, dx, dy });
  };
  const end = (e: React.PointerEvent) => { if (stick.current?.id !== e.pointerId) return; stick.current = null; setKnob(null); if (game.current) { game.current.input.x = 0; game.current.input.y = 0; } };
  const fire = (on: boolean) => { if (game.current) game.current.input.fire = on; };

  if (!ready) return <p className="pt-10 text-center font-bold text-muted">Loading...</p>;
  const sheet = "absolute inset-x-0 bottom-0 max-h-[82%] overflow-y-auto rounded-t-3xl border-t-4 border-gold bg-paper p-5 text-ink space-y-3";
  return createPortal(
    <div className="fixed inset-0 z-[90] select-none overflow-hidden bg-black text-white" style={{ touchAction: "none", WebkitTouchCallout: "none" }} role="application" aria-label="Germ Patrol">
      <canvas ref={canvas} className="absolute inset-0 h-full w-full" />
      {failed && <p className="absolute inset-x-6 top-1/3 text-center font-black">This phone could not start 3D graphics. <button type="button" className="underline" onClick={() => router.push("/blitz")}>Go back</button></p>}
      {phase !== "title" && <>
        <div className="absolute left-3 right-3 flex items-start justify-between gap-2" style={{ top: "calc(env(safe-area-inset-top, 0px) + 10px)" }}>
          <div className="space-y-1"><Bar v={hud.hp} color="#ef4444" label="Health" /><Bar v={(hud.ammo / MAX_AMMO) * 100} color={hud.power ? "#ffe45c" : "#38bdf8"} label="Ammo" /><Bar v={hud.fuel} color="#f59e0b" label="Fuel" /></div>
          <div className="text-right"><p className="text-xl font-black tabular-nums">{hud.score}</p><p className="text-xs font-black">{STAGES[hud.stage].name}</p><p className="text-xs font-bold opacity-80">{hud.boss === null ? `${hud.left} germs left` : "Boss"}</p></div>
          <button type="button" aria-label="Pause" onClick={() => game.current?.pause()} className="size-11 shrink-0 rounded-full bg-black/50 text-lg font-black">II</button>
        </div>
        {hud.boss !== null && <div className="absolute inset-x-8" style={{ top: "calc(env(safe-area-inset-top, 0px) + 78px)" }}><p className="text-center text-xs font-black">{STAGES[hud.stage].boss}</p><span className="block h-3 overflow-hidden rounded-full bg-black/50"><span className="block h-full bg-fuchsia-500" style={{ width: `${hud.boss * 100}%` }} /></span></div>}
      </>}
      {phase === "playing" && <>
        <div className="absolute bottom-0 left-0 h-3/5 w-3/5" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); stick.current = { id: e.pointerId, x: e.clientX, y: e.clientY }; setKnob({ x: e.clientX, y: e.clientY, dx: 0, dy: 0 }); }} onPointerMove={move} onPointerUp={end} onPointerCancel={end} />
        {knob ? <div className="pointer-events-none absolute size-28 rounded-full border-4 border-white/40" style={{ left: knob.x - 56, top: knob.y - 56 }}><span className="absolute left-1/2 top-1/2 size-12 rounded-full bg-white/80" style={{ transform: `translate(calc(-50% + ${knob.dx}px), calc(-50% + ${knob.dy}px))` }} /></div>
          : <p className="pointer-events-none absolute bottom-10 left-5 text-xs font-black opacity-70">Drag here to fly</p>}
        <button type="button" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); fire(true); }} onPointerUp={() => fire(false)} onPointerCancel={() => fire(false)} onContextMenu={(e) => e.preventDefault()}
          className="absolute bottom-8 right-5 size-24 rounded-full border-4 border-white/60 bg-emerald-500/90 text-lg font-black active:scale-95">FIRE</button>
        <button type="button" onClick={() => void reload()} className="absolute bottom-36 right-7 min-h-11 rounded-full border-2 border-white/60 bg-black/50 px-4 text-xs font-black">RELOAD</button>
      </>}
      {phase === "title" && !failed && <div className="absolute inset-0 flex flex-col justify-between p-5" style={{ paddingTop: "calc(env(safe-area-inset-top, 0px) + 16px)", paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 20px)" }}>
        <div><button type="button" onClick={() => router.push("/blitz")} className="min-h-11 rounded-full bg-black/45 px-4 text-sm font-black">Back</button>
          <h1 className="mt-3 text-center text-5xl font-black leading-none" style={{ textShadow: "0 6px 0 #000" }}>GERM<br /><span style={{ color: "#FFC800" }}>PATROL</span></h1>
          <p className="mt-2 text-center text-sm font-black">Fly in. Clear the infection. Answer to reload.</p></div>
        <div className="mx-auto w-full max-w-sm space-y-2">
          {modules.length > 0 && <select aria-label="Questions from" className="input w-full !text-ink" value={mod} onChange={(e) => setMod(e.target.value)}>{modules.map((m) => <option key={m.id} value={m.id}>{m.code ? `${m.code}: ` : ""}{m.title}</option>)}</select>}
          <button type="button" className="btn btn-gold w-full !min-h-14" onClick={() => { deck.current = { mod: "", qs: [] }; asking.current = false; game.current?.start(); }}>Play</button></div>
      </div>}
      {ask && <div className={sheet} role="dialog" aria-label="Question to reload">
        <p className="text-xs font-black uppercase tracking-wide text-muted">Answer to reload</p><p className="font-black">{ask.q.stem}</p>
        {ask.q.options.map((o) => <button key={o.id} type="button" disabled={!!ask.picked} onClick={() => answer(o.id)}
          className={`block w-full rounded-2xl border-2 border-b-4 p-3 text-left text-sm font-bold ${ask.correct === o.id ? "border-ok bg-ok-soft" : ask.picked === o.id ? (ask.correct === undefined ? "border-info bg-info-soft" : "border-bad bg-bad-soft") : "border-line"}`}>{o.text}</button>)}
        {ask.correct !== undefined && <><p className="font-black">{ask.correct === ask.picked ? "Correct. Full ammo and a power shot for 10 seconds." : "Not quite. You get 10 antibodies."}</p>{ask.why && <p className="text-sm font-semibold text-muted">{ask.why}</p>}
          <button type="button" className="btn btn-gold w-full" onClick={carryOn}>Back to the fight</button></>}
      </div>}
      {!ask && (phase === "paused" || phase === "cleared" || phase === "over" || phase === "won") && <div className={sheet} role="dialog">
        <h2 className="text-center text-2xl font-black">{phase === "paused" ? "Paused" : phase === "cleared" ? `${STAGES[hud.stage].name} cleared` : phase === "over" ? "You were overrun" : "The body is clear"}</h2>
        {phase !== "paused" && <p className="text-center font-black text-muted">Score {hud.score}</p>}
        {phase === "paused" && <button type="button" className="btn btn-gold w-full" onClick={() => game.current?.resume()}>Resume</button>}
        {phase === "cleared" && <button type="button" className="btn btn-gold w-full" onClick={() => game.current?.next()}>Next: {STAGES[hud.stage + 1]?.name}</button>}
        {phase === "over" && <button type="button" className="btn btn-gold w-full" onClick={() => game.current?.retry()}>Try again</button>}
        {phase === "won" && <button type="button" className="btn btn-gold w-full" onClick={() => game.current?.start()}>Play again</button>}
        <button type="button" className="btn w-full" onClick={() => router.push("/blitz")}>Leave</button>
      </div>}
    </div>, document.body);
}
