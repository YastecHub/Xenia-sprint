"use client";
// A public preview page: meet Zen and the whole crew, each one showing different moods and moves.
import { useEffect, useRef, useState } from "react";
import { Bee, type BeePose } from "@/components/Bee";
import { ART, UNIQUE_CHARS } from "@/lib/charData";

const POINTERS = ["bear", "cat", "bunny", "panda", "frog", "penguin", "girl", "fox"];
type Mood = { key: string; label: string; say: string; anim: string };
const M: Record<string, Mood> = {
  happy: { key: "happy", label: "Happy", say: "Hi! Ready to learn?", anim: "mo-hop" },
  cheer: { key: "cheer", label: "Excited", say: "Let's gooo!", anim: "mo-jacks" },
  proud: { key: "proud", label: "Proud", say: "I got every answer right!", anim: "mo-proud" },
  shy: { key: "shy", label: "Shy", say: "Oh... hello there.", anim: "mo-shy" },
  sleepy: { key: "sleepy", label: "Sleepy", say: "Five more minutes of revision...", anim: "mo-sleep" },
  curious: { key: "curious", label: "Curious", say: "Wait, why does that happen?", anim: "mo-curious" },
  dance: { key: "dance", label: "Dancing", say: "Streak saved. Time to dance!", anim: "mo-dance" },
  victory: { key: "victory", label: "Victory", say: "Level cleared!", anim: "mo-victory" },
  point: { key: "point", label: "Pointing", say: "Your turn. Try this one!", anim: "mo-point" },
  spin: { key: "spin", label: "Playful", say: "Whee!", anim: "mo-spin" },
};
// The eight characters with a pointing-and-winking picture show it most of the time; the other four come last and move less.
const PLAN: Record<string, string[]> = {
  bear: ["point", "happy", "point", "proud", "point", "dance"], cat: ["point", "curious", "point", "spin", "point", "happy"], bunny: ["point", "cheer", "point", "shy", "point", "victory"],
  panda: ["point", "happy", "point", "dance", "point", "proud"], frog: ["point", "spin", "point", "cheer", "point", "proud"], penguin: ["point", "shy", "point", "dance", "point", "victory"],
  fox: ["point", "curious", "point", "cheer", "point", "proud"], girl: ["point", "happy", "point", "shy", "point", "dance"],
  lion: ["proud", "victory", "happy"], pig: ["cheer", "dance", "happy"], koala: ["curious", "happy", "spin"], raccoon: ["victory", "cheer", "shy"],
};
const ORDER = ["zen", "bear", "cat", "bunny", "panda", "frog", "penguin", "fox", "girl", "lion", "pig", "koala", "raccoon"];
const GRID = ORDER.slice(1);
const ZEN: { pose: BeePose; say: string; label: string; anim: string }[] = [
  { pose: "wave", label: "Hello", say: "Hi, I'm Zen. Let's study together!", anim: "mo-hop" },
  { pose: "pointer", label: "Pointing", say: "That one! Open the next lesson.", anim: "mo-point" },
  { pose: "celebrate", label: "Celebrating", say: "New streak record!", anim: "mo-victory" },
  { pose: "think", label: "Thinking", say: "Hmm, which answer is it?", anim: "mo-curious" },
  { pose: "cool", label: "Cool", say: "Exams? Easy.", anim: "mo-proud" },
  { pose: "cheer", label: "Cheering", say: "You can do it!", anim: "mo-jacks" },
  { pose: "heart", label: "Kind", say: "Proud of you today.", anim: "mo-shy" },
  { pose: "sleep", label: "Sleepy", say: "Rest well, study again tomorrow.", anim: "mo-sleep" },
];
const CONF = ["#FDC116", "#4cc9f0", "#f72585", "#80ed99", "#fff"];

const CSS = `
.mt{background:radial-gradient(1200px 500px at 50% -80px,#2b3f8f 0,#0f1b3d 60%),#0f1b3d;color:#fff;min-height:100vh;font-family:inherit;padding-bottom:60px}
.mt h1{font-size:34px;font-weight:900;line-height:1.1;margin:0}.mt p{margin:0}
.mt-hero{max-width:900px;margin:0 auto;padding:28px 20px 12px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px}
.mt-grid{max-width:1000px;margin:10px auto 0;padding:0 14px;display:grid;grid-template-columns:repeat(auto-fill,minmax(155px,1fr));gap:14px}
.mt-card{overflow:hidden;background:linear-gradient(#1b2b5c,#16234b);border:1px solid #2c3f7a;border-radius:22px;padding:12px 8px 14px;display:flex;flex-direction:column;align-items:center;cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none}
.mt-stage{position:relative;height:215px;width:100%;display:flex;align-items:flex-end;justify-content:center}
.mt-say{background:#fff;color:#14213d;border-radius:14px;padding:8px 12px;font-weight:700;font-size:13px;text-align:center;min-height:38px;display:flex;align-items:center;max-width:100%}
.mt-chip{margin-top:10px;font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#FDC116}
.mt-name{font-weight:900;font-size:17px;margin-top:2px}
.mt-fig{position:relative;display:inline-block;transform-origin:50% 100%}
.mt-fig img{display:block;height:190px;width:auto;max-width:none;-webkit-user-drag:none}
.mt-spot{border-color:#FDC116!important;box-shadow:0 0 0 2px #FDC116,0 10px 40px rgba(253,193,22,.35);transform:translateY(-4px);transition:all .3s}
.mt-card{transition:all .3s}.mt-card:active{transform:scale(.98)}
.mt-now{display:flex;align-items:center;gap:8px;background:#1b2b5c;border:1px solid #2c3f7a;border-radius:999px;padding:8px 16px;font-size:14px}
.mt-eq{display:inline-flex;gap:2px;align-items:flex-end;height:16px}.mt-eq i{width:3px;background:#FDC116;border-radius:2px;animation:mt-eq .8s ease-in-out infinite}.mt-eq i:nth-child(2){animation-delay:.15s}.mt-eq i:nth-child(3){animation-delay:.3s}.mt-eq i:nth-child(4){animation-delay:.45s}
@keyframes mt-eq{0%,100%{height:4px}50%{height:16px}}
.mt-btn{background:#FDC116;color:#14213d;border:0;border-radius:999px;font-weight:900;padding:10px 20px;font-size:14px;cursor:pointer}
.mt .mt-ghost{background:transparent;color:#fff;border:2px solid #4a5fa8}
.mt-z{position:absolute;right:6%;top:6%;font-weight:900;color:#9ec1ff;animation:mt-zz 2.2s ease-in-out infinite}
.mt-cf{position:absolute;top:30%;width:8px;height:12px;border-radius:2px;animation:mt-conf 1.5s ease-out infinite}
@keyframes mt-zz{0%{opacity:0;transform:translate(0,10px) scale(.7)}40%{opacity:1}100%{opacity:0;transform:translate(14px,-30px) scale(1.3)}}
@keyframes mt-conf{0%{transform:translate(0,0) rotate(0);opacity:1}100%{transform:translate(var(--dx),-120px) rotate(300deg);opacity:0}}
@keyframes mo-hop{0%,100%{transform:translateY(0) scale(1,1)}20%{transform:scale(1.06,.93)}50%{transform:translateY(-16%) scale(.97,1.04)}75%{transform:scale(1.04,.96)}}
@keyframes mo-jacks{0%,100%{transform:translateY(0) scaleX(1)}25%{transform:translateY(-14%) scaleX(1.1)}50%{transform:translateY(0) scaleX(.94)}75%{transform:translateY(-14%) scaleX(1.1)}}
@keyframes mo-proud{0%,100%{transform:scale(1) rotate(0)}30%,70%{transform:scale(1.1) rotate(-3deg) translateY(-3%)}50%{transform:scale(1.12) rotate(3deg) translateY(-3%)}}
@keyframes mo-shy{0%,100%{transform:rotate(0) translateY(0) scale(1)}30%,70%{transform:rotate(-7deg) translateY(4%) scale(.94)}}
@keyframes mo-sleep{0%,100%{transform:rotate(-4deg) translateY(3%) scale(.97)}50%{transform:rotate(4deg) translateY(5%) scale(.96)}}
@keyframes mo-curious{0%,100%{transform:rotate(0)}25%{transform:rotate(-9deg) translateX(-3%)}60%{transform:rotate(8deg) translateX(3%)}}
@keyframes mo-dance{0%,100%{transform:translateX(0) rotate(0)}20%{transform:translateX(-9%) rotate(-8deg) translateY(-6%)}40%{transform:translateX(0) rotate(0)}60%{transform:translateX(9%) rotate(8deg) translateY(-6%)}80%{transform:translateX(0) rotate(0)}}
@keyframes mo-victory{0%,100%{transform:translateY(0) scale(1)}25%{transform:translateY(-22%) scale(1.06) rotate(-4deg)}50%{transform:translateY(0) scale(.96,1.04)}75%{transform:translateY(-22%) scale(1.06) rotate(4deg)}}
@keyframes mo-point{0%,100%{transform:scale(1)}30%{transform:scale(1.06) rotate(-2deg)}60%{transform:scale(1.05) rotate(2deg)}}
@keyframes mo-spin{0%{transform:rotateY(0)}100%{transform:rotateY(360deg)}}
.mo-hop{animation:mo-hop 1.3s ease-in-out infinite}.mo-jacks{animation:mo-jacks .9s ease-in-out infinite}.mo-proud{animation:mo-proud 1.8s ease-in-out infinite}.mo-shy{animation:mo-shy 2.2s ease-in-out infinite}
.mo-sleep{animation:mo-sleep 3.2s ease-in-out infinite}.mo-curious{animation:mo-curious 2.2s ease-in-out infinite}.mo-dance{animation:mo-dance 1s ease-in-out infinite}.mo-victory{animation:mo-victory 1s ease-in-out infinite}
.mo-point{animation:mo-point 1.6s ease-in-out infinite}.mo-spin{animation:mo-spin 1.6s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.mt [class^=mo-],.mt-z,.mt-cf{animation:none!important}}
`;

function Confetti() {
  return <>{Array.from({ length: 12 }).map((_, i) => (
    <span key={i} aria-hidden className="mt-cf" style={{ left: `${20 + ((i * 53) % 60)}%`, background: CONF[i % CONF.length], animationDelay: `${(i % 6) * 0.2}s`, ["--dx" as string]: `${((i % 5) - 2) * 18}px` } as React.CSSProperties} />
  ))}</>;
}

function Card({ id, name, plan, auto, tick, spot, speak }: { id: string; name: string; plan: string[]; auto: boolean; tick: number; spot: boolean; speak: (id: string) => void }) {
  const [i, setI] = useState(0);
  const slow = plan.indexOf("point") < 0;   // the four without a pointing picture move on less often
  useEffect(() => { if (auto && !spot && (!slow || tick % 2 === 0)) setI((x) => x + 1); }, [tick, auto]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (spot) { const k = plan.indexOf("point"); setI(k >= 0 ? k : 1); } }, [spot]); // eslint-disable-line react-hooks/exhaustive-deps
  const mood = M[plan[i % plan.length]];
  const src = mood.key === "point" && POINTERS.includes(id) ? `/mascot/cast/${id}-point.webp` : `/mascot/cast/${id}.webp`;
  return (
    <div className={`mt-card${spot ? " mt-spot" : ""}`} onClick={() => { setI((x) => x + 1); speak(id); }}>
      <div className="mt-stage">
        <span className={`mt-fig ${mood.anim}`} key={mood.key}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={name} draggable={false} />
        </span>
        {mood.key === "sleepy" && <><span className="mt-z" style={{ fontSize: 22 }}>Z</span><span className="mt-z" style={{ fontSize: 15, right: "16%", animationDelay: ".8s" }}>z</span></>}
        {(mood.key === "victory" || mood.key === "cheer" || spot) && <Confetti />}
      </div>
      <div className="mt-name">{name}</div>
      <div className="mt-chip">{mood.label}</div>
      <div className="mt-say" style={{ marginTop: 8 }}>{mood.say}</div>
    </div>
  );
}

export default function Meet() {
  const [auto, setAuto] = useState(true);
  const [tick, setTick] = useState(0);
  const [z, setZ] = useState(0);
  const [party, setParty] = useState(false);
  const [spot, setSpot] = useState(-1);
  const music = useRef<HTMLAudioElement | null>(null);
  const voice = useRef<HTMLAudioElement | null>(null);
  useEffect(() => { if (!auto) return; const t = setInterval(() => setTick((x) => x + 1), 3800); return () => clearInterval(t); }, [auto]);
  const speak = (id: string) => {
    if (!party) return;
    try { voice.current?.pause(); const a = new Audio(`/meet/${id}.mp3`); a.volume = 1; voice.current = a; if (music.current) music.current.volume = 0.16; a.onended = () => { if (music.current) music.current.volume = 0.4; }; void a.play(); } catch { /* sound is optional */ }
  };
  const start = () => {
    if (party) { setParty(false); setSpot(-1); music.current?.pause(); voice.current?.pause(); return; }
    try { const m = new Audio("/meet/music.mp3"); m.loop = true; m.volume = 0.4; music.current = m; void m.play(); } catch { /* sound is optional */ }
    setParty(true); setSpot(0);
  };
  useEffect(() => () => { music.current?.pause(); voice.current?.pause(); }, []);
  useEffect(() => { if (!party) return; const t = setInterval(() => setSpot((s) => (s + 1) % ORDER.length), 5600); return () => clearInterval(t); }, [party]);
  useEffect(() => { if (party && spot >= 0) { if (ORDER[spot] === "zen") setZ(0); speak(ORDER[spot]); } }, [spot, party]); // eslint-disable-line react-hooks/exhaustive-deps
  const zen = ZEN[z % ZEN.length];
  const who = spot >= 0 ? (spot === 0 ? "Zen the bee" : ART[(UNIQUE_CHARS.find((k) => ART[k].id === ORDER[spot]) ?? "beaker")].label) : "";
  return (
    <div className="mt">
      <style>{CSS}</style>
      <div className="mt-hero">
        <div style={{ color: "#FDC116", fontWeight: 800, letterSpacing: ".12em", fontSize: 12 }}>XENIA SPRINT</div>
        <h1>Meet Zen and the crew</h1>
        <p style={{ color: "#b8c6ee", maxWidth: 520 }}>Thirteen study buddies, each with their own moods and moves. Tap anyone to change what they are doing, or press Start the party for music and voices.</p>
        <div className={`mt-card${spot === 0 ? " mt-spot" : ""}`} style={{ width: "min(360px,100%)", marginTop: 8 }} onClick={() => { setZ((x) => x + 1); speak("zen"); }}>
          <div className="mt-stage" style={{ height: 300, paddingTop: 36 }}>
            <span className={`mt-fig ${zen.anim}`} key={zen.pose}><Bee pose={zen.pose} size={250} still={zen.pose === "sleep"} /></span>
            {zen.pose === "sleep" && <><span className="mt-z" style={{ fontSize: 24 }}>Z</span><span className="mt-z" style={{ fontSize: 16, right: "16%", animationDelay: ".8s" }}>z</span></>}
            {zen.pose === "celebrate" && <Confetti />}
          </div>
          <div className="mt-name" style={{ fontSize: 22 }}>Zen the bee</div>
          <div className="mt-chip">{zen.label}</div>
          <div className="mt-say" style={{ marginTop: 8 }}>{zen.say}</div>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center", alignItems: "center" }}>
          <button className="mt-btn" onClick={start}>{party ? "Stop the party" : "Start the party (sound on)"}</button>
          <button className="mt-btn mt-ghost" onClick={() => setAuto((a) => !a)}>{auto ? "Pause moves" : "Play moves"}</button>
        </div>
        {party && <div className="mt-now"><span className="mt-eq"><i /><i /><i /><i /></span>Now introducing: <b>{who}</b></div>}
      </div>
      <div className="mt-grid">
        {GRID.map((id) => { const k = UNIQUE_CHARS.find((c) => ART[c].id === id)!; const a = ART[k]; return <Card key={a.id} id={a.id} name={a.label} plan={PLAN[a.id]} auto={auto} tick={tick} spot={party && ORDER[spot] === a.id} speak={speak} />; })}
      </div>
    </div>
  );
}
