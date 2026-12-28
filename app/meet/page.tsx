"use client";
// Public preview: meet Zen and the whole crew, with their voices, moods and moves, in the app's own look.
import { useEffect, useRef, useState } from "react";
import { CrewFigure } from "@/components/CrewStage";
import { Wordmark } from "@/components/Brand";
import { CREW, MOODS, ZEN_POSES } from "@/lib/crew";
import { speakCrew, stopCrew } from "@/lib/crewVoice";
import type { BeePose } from "@/components/Bee";

function Card({ id, name, plan, auto, tick, spot, say }: { id: string; name: string; plan: string[]; auto: boolean; tick: number; spot: boolean; say: (id: string) => void }) {
  const [i, setI] = useState(0);
  const slow = plan.indexOf("point") < 0;   // the four without a pointing picture move on less often
  useEffect(() => { if (auto && !spot && (!slow || tick % 2 === 0)) setI((x) => x + 1); }, [tick, auto]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (spot) { const k = plan.indexOf("point"); setI(k >= 0 ? k : 1); } }, [spot]); // eslint-disable-line react-hooks/exhaustive-deps
  const mood = MOODS[plan[i % plan.length]];
  return (
    <button type="button" onClick={() => { setI((x) => x + 1); say(id); }} className={`flex w-full flex-col items-center rounded-3xl border-2 border-b-4 bg-paper px-2 pb-4 pt-3 text-center transition-all active:scale-[.98] ${spot ? "-translate-y-1 border-gold shadow-lg" : "border-line"}`}>
      <CrewFigure id={id} mood={mood} size={190} />
      <div className="mt-2 text-base font-black">{name}</div>
      <div className="text-[11px] font-black uppercase tracking-widest text-gold-deep">{mood.label}</div>
      <div className="mt-2 w-full rounded-2xl bg-snow px-3 py-2 text-[13px] font-black leading-snug">{mood.say}</div>
    </button>
  );
}

export default function Meet() {
  const [auto, setAuto] = useState(true);
  const [tick, setTick] = useState(0);
  const [z, setZ] = useState(0);
  const [party, setParty] = useState(false);
  const [spot, setSpot] = useState(-1);
  const music = useRef<HTMLAudioElement | null>(null);
  useEffect(() => { if (!auto) return; const t = setInterval(() => setTick((x) => x + 1), 3800); return () => clearInterval(t); }, [auto]);
  const duck = (low: boolean) => { if (music.current) music.current.volume = low ? 0.12 : 0.32; };
  const say = (id: string) => { if (party) { duck(true); speakCrew(id, { force: true, onEnd: () => duck(false) }); } else speakCrew(id, { force: true }); };
  const start = () => {
    if (party) { setParty(false); setSpot(-1); music.current?.pause(); stopCrew(); return; }
    try { const m = new Audio("/meet/music.mp3"); m.loop = true; m.volume = 0.32; music.current = m; void m.play().catch(() => {}); } catch { /* sound is optional */ }
    setParty(true); setSpot(0);
  };
  useEffect(() => () => { music.current?.pause(); stopCrew(); }, []);
  useEffect(() => { if (!party) return; const t = setInterval(() => setSpot((s) => (s + 1) % CREW.length), 6200); return () => clearInterval(t); }, [party]);
  useEffect(() => { if (party && spot >= 0) { if (CREW[spot].id === "zen") setZ(0); say(CREW[spot].id); } }, [spot, party]); // eslint-disable-line react-hooks/exhaustive-deps
  const zen = ZEN_POSES[z % ZEN_POSES.length];
  const zenMood = { ...MOODS.happy, key: zen.pose === "sleep" ? "sleepy" : zen.pose === "celebrate" ? "victory" : zen.pose === "cheer" ? "cheer" : "happy", anim: zen.anim };
  const now = spot >= 0 ? CREW[spot].name : "";
  return (
    <main className="min-h-dvh bg-paper pb-16 text-ink">
      <section className="mx-auto flex max-w-xl flex-col items-center gap-3 px-5 pb-4 pt-6 text-center">
        <Wordmark height={30} />
        <h1 className="text-4xl font-black leading-tight">Meet Zen and the crew</h1>
        <p className="max-w-md font-semibold text-muted">Thirteen study buddies, each with their own voice, moods and moves. Press play for music and introductions, or tap anyone to hear them.</p>
        <button type="button" onClick={() => { setZ((x) => x + 1); say("zen"); }} className={`mt-2 flex w-full max-w-sm flex-col items-center rounded-3xl border-2 border-b-4 bg-paper px-3 pb-4 pt-3 transition-all active:scale-[.98] ${spot === 0 ? "border-gold shadow-lg" : "border-line"}`}>
          <CrewFigure id="zen" mood={zenMood} size={270} zenPose={zen.pose as BeePose} />
          <div className="mt-2 text-xl font-black">Zen the bee</div>
          <div className="text-[11px] font-black uppercase tracking-widest text-gold-deep">{zen.label}</div>
          <div className="mt-2 w-full rounded-2xl bg-snow px-3 py-2 text-sm font-black">{zen.say}</div>
        </button>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={start} className="btn btn-gold">{party ? "STOP THE PARTY" : "START THE PARTY"}</button>
          <button type="button" onClick={() => setAuto((a) => !a)} className="btn">{auto ? "PAUSE MOVES" : "PLAY MOVES"}</button>
        </div>
        {party && <div className="flex items-center gap-2 rounded-full border-2 border-line bg-snow px-4 py-2 text-sm font-black">
          <span className="inline-flex h-4 items-end gap-0.5" aria-hidden>{[0, 1, 2, 3].map((n) => <i key={n} className="eq-bar w-[3px] rounded bg-gold" style={{ animationDelay: `${n * 0.15}s` }} />)}</span>
          Now introducing: <b>{now}</b>
        </div>}
      </section>
      <section className="mx-auto grid max-w-5xl grid-cols-2 gap-3 px-3 sm:grid-cols-3 lg:grid-cols-4">
        {CREW.slice(1).map((c) => <Card key={c.id} id={c.id} name={c.name} plan={c.plan} auto={auto} tick={tick} spot={party && CREW[spot]?.id === c.id} say={say} />)}
      </section>
      <style>{`.eq-bar{animation:eq .8s ease-in-out infinite;height:4px;display:inline-block}@keyframes eq{0%,100%{height:4px}50%{height:16px}}`}</style>
    </main>
  );
}
