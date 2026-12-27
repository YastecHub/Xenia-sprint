"use client";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { sfx } from "@/lib/sfx";

export type ZenMood = "happy" | "cheer" | "sleep" | "think" | "oops";

/**
 * Zen, the Xenia Sprint bee, drawn as a layered vector character and rigged with CSS: breathing, wing flutter, a waving arm,
 * springy antennae, random blinks, eyes and head that follow your finger, and a jump with sparkles and hearts when tapped.
 * Tap three times quickly and Zen does a spin.
 */
export function Zen({ mood = "happy", size = 200, wave = true, doctor = true, interactive = true, still = false, face = false, label }: { mood?: ZenMood; size?: number; wave?: boolean; doctor?: boolean; interactive?: boolean; still?: boolean; face?: boolean; label?: string }) {
  const uid = useId().replace(/:/g, "");
  const g = (n: string) => `${uid}-${n}`;
  const root = useRef<SVGSVGElement>(null);
  const head = useRef<SVGGElement>(null);
  const pupL = useRef<SVGGElement>(null);
  const pupR = useRef<SVGGElement>(null);
  const [blink, setBlink] = useState(false);
  const [fx, setFx] = useState<"" | "hop" | "spin">("");
  const [burst, setBurst] = useState(0);
  const [glance, setGlance] = useState(0);
  const taps = useRef<number[]>([]);
  const target = useRef({ x: 0, y: 0 }); const cur = useRef({ x: 0, y: 0 }); const raf = useRef(0);

  // Blinking, now and then (never while asleep).
  useEffect(() => {
    if (mood === "sleep" || mood === "cheer") return;
    let t: ReturnType<typeof setTimeout>;
    const next = () => { t = setTimeout(() => { setBlink(true); setTimeout(() => setBlink(false), 130); if (Math.random() < 0.25) setTimeout(() => { setBlink(true); setTimeout(() => setBlink(false), 120); }, 260); next(); }, 2200 + Math.random() * 3200); };
    next(); return () => clearTimeout(t);
  }, [mood]);

  // Look around by itself every so often.
  useEffect(() => {
    if (!interactive || mood === "sleep") return;
    const t = setInterval(() => setGlance((n) => n + 1), 6500 + Math.random() * 3000);
    return () => clearInterval(t);
  }, [interactive, mood]);
  useEffect(() => {
    if (!glance) return;
    const nx = Math.random() * 1.6 - 0.8, ny = Math.random() * 0.8 - 0.3;
    target.current = { x: nx, y: ny }; kick();
    const t = setTimeout(() => { target.current = { x: 0, y: 0 }; kick(); }, 1300);
    return () => clearTimeout(t);
  }, [glance]); // eslint-disable-line react-hooks/exhaustive-deps

  // Eyes and head follow the pointer.
  const frame = useCallback(() => {
    const c = cur.current, t = target.current;
    c.x += (t.x - c.x) * 0.14; c.y += (t.y - c.y) * 0.14;
    const px = c.x * 9, py = c.y * 8;
    pupL.current?.style.setProperty("transform", `translate(${px}px, ${py}px)`);
    pupR.current?.style.setProperty("transform", `translate(${px}px, ${py}px)`);
    head.current?.style.setProperty("transform", `translate(${c.x * 9}px, ${c.y * 6}px)`);
    if (Math.abs(t.x - c.x) > 0.003 || Math.abs(t.y - c.y) > 0.003) raf.current = requestAnimationFrame(frame); else raf.current = 0;
  }, []);
  const kick = useCallback(() => { if (!raf.current) raf.current = requestAnimationFrame(frame); }, [frame]);
  useEffect(() => {
    if (!interactive || mood === "sleep") return;
    const move = (e: PointerEvent) => {
      const r = root.current?.getBoundingClientRect(); if (!r) return;
      const cx = r.left + r.width / 2, cy = r.top + r.height * 0.4;
      target.current = { x: Math.max(-1, Math.min(1, (e.clientX - cx) / 220)), y: Math.max(-1, Math.min(1, (e.clientY - cy) / 220)) }; kick();
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => { window.removeEventListener("pointermove", move); cancelAnimationFrame(raf.current); raf.current = 0; };
  }, [interactive, mood, kick]);

  const tap = () => {
    if (!interactive) return;
    const now = Date.now(); taps.current = [...taps.current.filter((x) => now - x < 1300), now];
    setBurst((b) => b + 1);
    const spin = taps.current.length >= 3; if (spin) taps.current = [];
    setFx(spin ? "spin" : "hop"); setTimeout(() => setFx(""), spin ? 1000 : 750);
    try { sfx.pop(); } catch { /* no sound */ }
  };

  const open = mood === "cheer" || fx !== "";
  const armR = mood === "cheer" ? -150 : mood === "sleep" ? -4 : mood === "think" ? -35 : mood === "oops" ? -18 : wave ? -138 : -8;
  const armL = mood === "cheer" ? 150 : mood === "think" ? 8 : mood === "oops" ? 138 : mood === "sleep" ? 4 : 8;
  const asleep = mood === "sleep", joy = mood === "cheer";
  const Y = "#FFC800", YD = "#F0A800", YL = "#FFDF4D", INK = "#3A2A12", EYE = "#3C3C3C", OR = "#FF9600", ORD = "#E07F00";
  const body = "M62 190 C62 96 120 62 200 62 C280 62 338 96 338 190 L338 296 C338 348 300 376 250 376 L150 376 C100 376 62 348 62 296 Z";
  const Wing = () => (<g><path d="M0 0 C-10 -60 -60 -96 -104 -84 C-130 -76 -118 -26 -78 6 C-52 24 -16 20 0 0 Z" fill="#CDEEFF" /><path d="M-18 -4 C-30 -34 -60 -58 -90 -64 C-70 -30 -44 -4 -18 -4 Z" fill="#E9F8FF" /></g>);
  return (<svg ref={root} viewBox={face ? "36 20 328 316" : "0 0 400 440"} width={size} height={Math.round(face ? size * (316 / 328) : size * 1.1)} role="img" aria-label={label ?? "Zen, the Xenia Sprint bee"} className={`zn zn-${mood} ${still || face ? "zn-still" : ""} ${face ? "zn-face" : ""} ${fx ? `zn-${fx}` : ""}`} onClick={tap} style={{ cursor: interactive && !face ? "pointer" : undefined, overflow: face ? "hidden" : "visible", touchAction: "manipulation", WebkitTapHighlightColor: "transparent" }}>
    <style>{CSS}</style>
    <defs>
      <clipPath id={g("clipBody")}><path d={body} /></clipPath>
      <clipPath id={g("clipMouth")}><path d="M174 250 Q200 260 226 250 Q224 292 200 292 Q176 292 174 250 Z" /></clipPath>
    </defs>

    <g className="zn-shadow"><ellipse cx="200" cy="424" rx="96" ry="10" fill="#000" opacity=".08" /></g>

    <g className="zn-all"><g className="zn-breathe">
      {/* wings */}
      <g transform="translate(92 176) rotate(14)"><g className="zn-wingL"><Wing /></g></g>
      <g transform="translate(308 176) scale(-1 1) rotate(14)"><g className="zn-wingR"><Wing /></g></g>

      {/* antennae */}
      <g transform="translate(166 74)"><g className="zn-antL"><path d="M0 0 Q-10 -26 -30 -42" stroke={INK} strokeWidth="9" fill="none" strokeLinecap="round" /><g className="zn-ball"><circle cx="-33" cy="-46" r="13" fill={INK} /></g></g></g>
      <g transform="translate(234 74)"><g className="zn-antR"><path d="M0 0 Q10 -26 30 -42" stroke={INK} strokeWidth="9" fill="none" strokeLinecap="round" /><g className="zn-ball"><circle cx="33" cy="-46" r="13" fill={INK} /></g></g></g>

      {/* detached feet, like Duo's */}
      <g className="zn-footL"><rect x="116" y="384" width="62" height="28" rx="14" fill={OR} transform="rotate(-8 147 398)" /></g>
      <g className="zn-footR"><rect x="222" y="384" width="62" height="28" rx="14" fill={OR} transform="rotate(8 253 398)" /></g>

      {/* body: one flat squircle */}
      <path d={body} fill={Y} />
      <g clipPath={`url(#${g("clipBody")})`}>
        <path d="M250 130 C330 150 360 240 340 330 L340 400 L240 400 C300 340 320 220 250 130 Z" fill={YD} opacity=".7" />
        <path d="M40 286 Q200 312 360 286 L360 318 Q200 344 40 318 Z" fill={INK} />
        <path d="M40 338 Q200 364 360 338 L360 400 L40 400 Z" fill={INK} />
      </g>

      {/* face patch + face */}
      <g ref={head} className="zn-headwrap" style={{ transformOrigin: "200px 200px" }}>
        <ellipse cx="200" cy="196" rx="124" ry="82" fill={YL} />
        <ellipse cx="94" cy="232" rx="17" ry="11" fill="#FF8FA3" opacity=".8" /><ellipse cx="306" cy="232" rx="17" ry="11" fill="#FF8FA3" opacity=".8" />
        {asleep ? (<g stroke={INK} strokeWidth="8" strokeLinecap="round" fill="none"><path d="M128 190 Q158 210 188 190" /><path d="M212 190 Q242 210 272 190" /></g>)
          : joy ? (<g stroke={INK} strokeWidth="9" strokeLinecap="round" fill="none"><path d="M126 204 Q158 160 190 204" /><path d="M210 204 Q242 160 274 204" /></g>)
          : (<g className={`zn-eyes ${blink ? "zn-blink" : ""}`}>
            {[158, 242].map((x, i) => (<g key={x}>
              <ellipse cx={x} cy="188" rx="38" ry="44" fill="#fff" />
              <g ref={i ? pupR : pupL}><g transform={`translate(${i ? -3 : 3} ${mood === "think" ? -6 : mood === "oops" ? 5 : 2})`}>
                <ellipse cx={x} cy="192" rx="20" ry="26" fill={EYE} /><circle cx={x + 6} cy="182" r="6" fill="#fff" />
              </g></g>
            </g>))}
          </g>)}
        {mood === "think" && <g stroke={INK} strokeWidth="7" strokeLinecap="round" fill="none"><path d="M122 130 Q154 120 186 132" /><path d="M214 112 Q244 94 276 116" /></g>}
        {mood === "oops" && <g stroke={INK} strokeWidth="7" strokeLinecap="round" fill="none"><path d="M124 132 Q154 132 186 112" /><path d="M214 112 Q246 132 276 132" /></g>}
        {asleep ? (<ellipse cx="200" cy="262" rx="11" ry="9" fill="#B5651D" />)
          : mood === "oops" ? (<path d="M180 270 Q200 252 220 270" stroke={INK} strokeWidth="8" fill="none" strokeLinecap="round" />)
          : mood === "think" ? (<path d="M182 262 Q202 270 222 258" stroke={INK} strokeWidth="8" fill="none" strokeLinecap="round" />)
          : (<g className={open ? "zn-mouth zn-mouth-open" : "zn-mouth"}>
            <path d="M174 250 Q200 260 226 250 Q224 292 200 292 Q176 292 174 250 Z" fill="#9A4F12" />
            <g clipPath={`url(#${g("clipMouth")})`}><ellipse cx="200" cy="292" rx="19" ry="12" fill="#FF8A5C" /></g>
          </g>)}
      </g>

      {/* detached arms */}
      <g transform="translate(66 250)"><g className="zn-armL" style={{ ["--a" as string]: `${armL}deg` }}><rect x="-17" y="-6" width="34" height="74" rx="17" fill={YD} /></g></g>
      <g transform="translate(334 250)"><g className={`zn-armR ${mood === "happy" && wave ? "zn-waving" : ""}`} style={{ ["--a" as string]: `${armR}deg` }}><rect x="-17" y="-6" width="34" height="74" rx="17" fill={YD} /></g></g>
    </g></g>

    {asleep && <g className="zn-zzz" fill="#6b7fd7" fontWeight="900" fontFamily="system-ui, sans-serif"><text x="318" y="96" fontSize="36">z</text><text x="344" y="64" fontSize="27">z</text><text x="364" y="38" fontSize="20">z</text></g>}
    {mood === "think" && <g className="zn-q"><circle cx="340" cy="76" r="30" fill="#fff" stroke="#e5e5e5" strokeWidth="3" /><text x="340" y="88" textAnchor="middle" fontSize="38" fontWeight="900" fill="#1CB0F6" fontFamily="system-ui, sans-serif">?</text></g>}
    {joy && <g className="zn-confetti">{[[34, 90, "#FF4B91"], [356, 110, "#1CB0F6"], [20, 220, "#58CC02"], [376, 240, "#FFC800"], [100, 20, "#FFC800"], [300, 14, "#FF4B91"]].map(([x, y, c], i) => (<rect key={i} x={x as number} y={y as number} width="11" height="19" rx="3" fill={c as string} style={{ animationDelay: `${i * 0.18}s` }} transform={`rotate(${i * 37} ${x} ${y})`} />))}</g>}
    {burst > 0 && <g key={burst} className="zn-burst" aria-hidden>
      {[[-100, -30, "✦", "#FFC800"], [100, -50, "✦", "#FFC800"], [0, -120, "♥", "#FF4B91"], [-70, -100, "✦", "#fff"], [76, -104, "♥", "#FF4B91"]].map(([dx, dy, ch, c], i) => (<text key={i} x="200" y="170" fontSize={i % 2 ? 30 : 38} fill={c as string} textAnchor="middle" style={{ ["--dx" as string]: `${dx}px`, ["--dy" as string]: `${dy}px`, animationDelay: `${i * 0.05}s` }}>{ch}</text>))}
    </g>}
  </svg>);
}

const CSS = `
.zn .zn-all{transform-origin:200px 420px;transform-box:view-box}
.zn .zn-breathe{transform-origin:200px 410px;animation:znBreathe 2.6s ease-in-out infinite}
.zn .zn-shadow{transform-origin:200px 420px;animation:znShadow 2.6s ease-in-out infinite}
.zn-sleep .zn-breathe{animation-duration:4.2s}.zn-sleep .zn-shadow{animation-duration:4.2s}
@keyframes znBreathe{0%,100%{transform:translateY(0) scale(1,1)}50%{transform:translateY(-9px) scale(.985,1.02)}}
@keyframes znShadow{0%,100%{transform:scale(1)}50%{transform:scale(.88);opacity:.8}}
.zn .zn-wingL{transform-origin:0 0;animation:znFlapL .16s ease-in-out infinite alternate}
.zn .zn-wingR{transform-origin:0 0;animation:znFlapR .16s ease-in-out infinite alternate}
.zn-sleep .zn-wingL,.zn-sleep .zn-wingR{animation:none}
.zn-hop .zn-wingL,.zn-hop .zn-wingR,.zn-spin .zn-wingL,.zn-spin .zn-wingR,.zn-cheer .zn-wingL,.zn-cheer .zn-wingR{animation-duration:.07s}
@keyframes znFlapL{from{transform:rotate(7deg)}to{transform:rotate(-12deg)}}
@keyframes znFlapR{from{transform:rotate(-7deg)}to{transform:rotate(12deg)}}
.zn .zn-armR,.zn .zn-armL{transform:rotate(var(--a));transition:transform .45s cubic-bezier(.3,1.5,.5,1)}
.zn .zn-armR{transform-origin:0 0}.zn .zn-armL{transform-origin:0 0}
.zn .zn-waving{animation:znWave .55s ease-in-out infinite alternate}
@keyframes znWave{from{transform:rotate(-125deg)}to{transform:rotate(-158deg)}}
.zn-cheer .zn-armR,.zn-cheer .zn-armL{animation:znCheerArm .5s ease-in-out infinite alternate}
@keyframes znCheerArm{from{transform:rotate(calc(var(--a) - 8deg))}to{transform:rotate(calc(var(--a) + 8deg))}}
.zn .zn-antL{transform-origin:0 0;animation:znAntL 2.4s ease-in-out infinite}
.zn .zn-antR{transform-origin:0 0;animation:znAntR 2.4s ease-in-out .35s infinite}
@keyframes znAntL{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(7deg)}}
@keyframes znAntR{0%,100%{transform:rotate(5deg)}50%{transform:rotate(-7deg)}}
.zn .zn-sweep{animation:znSweep 6.5s ease-in-out 1.5s infinite}
@keyframes znSweep{0%{transform:translateX(0)}22%,100%{transform:translateX(560px)}}
.zn .zn-footL,.zn .zn-footR{animation:znFoot 2.6s ease-in-out infinite}.zn .zn-footR{animation-delay:.2s}
@keyframes znFoot{0%,100%{transform:translateY(0)}50%{transform:translateY(3px)}}
.zn .zn-ball{transform-box:fill-box;transform-origin:center;animation:znBall 2.4s ease-in-out infinite}
@keyframes znBall{0%,100%{transform:translate(0,0)}50%{transform:translate(2px,-3px)}}
.zn .zn-eyes{transform-box:fill-box;transform-origin:center 60%;transition:transform .08s}
.zn .zn-blink{transform:scaleY(.08)}
.zn .zn-mouth{transform-box:fill-box;transform-origin:center top;transition:transform .15s}
.zn .zn-mouth-open{transform:scale(1.12,1.22)}
.zn-hop .zn-all{animation:znHop .72s cubic-bezier(.3,.8,.4,1)}
.zn-spin .zn-all{animation:znSpin .95s cubic-bezier(.4,.7,.3,1)}
@keyframes znHop{0%{transform:scale(1.1,.88)}28%{transform:translateY(-62px) scale(.94,1.1) rotate(-4deg)}52%{transform:translateY(-24px) rotate(3deg)}76%{transform:translateY(0) scale(1.08,.92)}100%{transform:none}}
@keyframes znSpin{0%{transform:scale(1.1,.88)}25%{transform:translateY(-70px) scale(.94,1.1) rotate(0)}70%{transform:translateY(-40px) rotate(360deg)}88%{transform:scale(1.1,.9) rotate(360deg)}100%{transform:rotate(360deg)}}
.zn .zn-zzz text{animation:znZ 2.6s ease-in-out infinite;opacity:0}.zn .zn-zzz text:nth-child(2){animation-delay:.6s}.zn .zn-zzz text:nth-child(3){animation-delay:1.2s}
@keyframes znZ{0%{opacity:0;transform:translateY(10px)}30%{opacity:1}100%{opacity:0;transform:translateY(-12px)}}
.zn .zn-q{animation:znQ 1.8s ease-in-out infinite;transform-origin:318px 70px}
@keyframes znQ{0%,100%{transform:scale(1) rotate(-4deg)}50%{transform:scale(1.07) rotate(4deg)}}
.zn .zn-confetti rect{animation:znConf 1.6s ease-in infinite;opacity:0}
@keyframes znConf{0%{opacity:0;transform:translateY(-14px)}20%{opacity:1}100%{opacity:0;transform:translateY(80px)}}
.zn .zn-burst text{animation:znBurst .95s ease-out forwards;opacity:0;paint-order:stroke;stroke:#fff;stroke-width:3px;stroke-linejoin:round}
@keyframes znBurst{0%{opacity:0;transform:translate(0,0) scale(.3)}25%{opacity:1}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(1.1) rotate(25deg)}}
.zn-still *{animation:none!important;transition:none!important}
.zn-face .zn-armL,.zn-face .zn-armR,.zn-face .zn-footL,.zn-face .zn-footR,.zn-face .zn-shadow{display:none}
@media (prefers-reduced-motion:reduce){.zn *{animation:none!important;transition:none!important}}
`;
