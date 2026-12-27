"use client";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { sfx } from "@/lib/sfx";

export type ZeniMood = "happy" | "cheer" | "sleep" | "think" | "oops";

/**
 * Zen, the Xenia Sprint bee, drawn as a layered vector character and rigged with CSS: breathing, wing flutter, a waving arm,
 * springy antennae, random blinks, eyes and head that follow your finger, and a jump with sparkles and hearts when tapped.
 * Tap three times quickly and Zeni does a spin.
 */
export function Zeni({ mood = "happy", size = 200, wave = true, doctor = true, interactive = true, still = false, label }: { mood?: ZeniMood; size?: number; wave?: boolean; doctor?: boolean; interactive?: boolean; still?: boolean; label?: string }) {
  const uid = useId().replace(/:/g, "");
  const g = (n: string) => `${uid}-${n}`;
  const root = useRef<SVGSVGElement>(null);
  const headRef = useRef<SVGGElement>(null);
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
    headRef.current?.style.setProperty("transform", `translate(${c.x * 9}px, ${c.y * 6}px)`);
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
  // palette: saturated, with a darker "bottom edge" on every shape, like Duo
  const Y = "#FFC800", YS = "#F59A00", YH = "#FFE066", RING = "#FFE78A", INK = "#3C3C3C", OR = "#FF9600", ORS = "#E07400", BR = "#7A3B0C";
  const head = "M44 204 C44 112 106 70 200 70 C294 70 356 112 356 204 C356 282 304 330 200 330 C96 330 44 282 44 204 Z";
  const bodyP = "M112 278 C112 256 142 248 200 248 C258 248 288 256 288 278 L292 338 C294 378 262 394 200 394 C138 394 106 378 108 338 Z";
  const Wing = () => (<g><path d="M0 0 C-10 -62 -62 -100 -108 -88 C-136 -80 -122 -26 -80 8 C-54 26 -16 22 0 0 Z" fill="#38BDF8" /><path d="M-8 -6 C-16 -52 -60 -82 -100 -78 C-98 -40 -60 -6 -8 -6 Z" fill="#9BE0FF" /></g>);
  return (<svg ref={root} viewBox="0 0 400 440" width={size} height={Math.round(size * 1.1)} role="img" aria-label={label ?? "Zen, the Xenia Sprint bee"} className={`zn zn-${mood} ${still ? "zn-still" : ""} ${fx ? `zn-${fx}` : ""}`} onClick={tap} style={{ cursor: interactive ? "pointer" : undefined, overflow: "visible", touchAction: "manipulation", WebkitTapHighlightColor: "transparent" }}>
    <style>{CSS}</style>
    <defs>
      <clipPath id={g("cHead")}><path d={head} /></clipPath>
      <clipPath id={g("cBody")}><path d={bodyP} /></clipPath>
      <clipPath id={g("clipMouth")}><path d="M172 262 Q200 270 228 262 Q226 304 200 304 Q174 304 172 262 Z" /></clipPath>
    </defs>

    <g className="zn-shadow"><ellipse cx="200" cy="428" rx="100" ry="9" fill="#000" opacity=".09" /></g>

    <g className="zn-all"><g className="zn-breathe">
      {/* wings */}
      <g transform="translate(78 250) rotate(10)"><g className="zn-wingL"><Wing /></g></g>
      <g transform="translate(322 250) scale(-1 1) rotate(10)"><g className="zn-wingR"><Wing /></g></g>

      {/* feet */}
      <g className="zn-footL"><rect x="116" y="396" width="64" height="28" rx="14" fill={ORS} transform="rotate(-6 148 410)" /><rect x="116" y="392" width="64" height="26" rx="13" fill={OR} transform="rotate(-6 148 405)" /></g>
      <g className="zn-footR"><rect x="220" y="396" width="64" height="28" rx="14" fill={ORS} transform="rotate(6 252 410)" /><rect x="220" y="392" width="64" height="26" rx="13" fill={OR} transform="rotate(6 252 405)" /></g>

      {/* body */}
      <path d={bodyP} fill={YS} />
      <g clipPath={`url(#${g("cBody")})`}>
        <path d={bodyP} fill={Y} transform="translate(0 -12)" />
        <path d="M90 296 Q200 312 310 296 L310 322 Q200 338 90 322 Z" fill={INK} />
        <path d="M90 346 Q200 362 310 346 L310 376 Q200 392 90 376 Z" fill={INK} />
      </g>

      {/* head */}
      <g ref={headRef} className="zn-headwrap" style={{ transformOrigin: "200px 200px" }}>
        {/* antennae */}
        <g transform="translate(152 78)"><g className="zn-antL"><path d="M0 0 Q-8 -30 -28 -50" stroke={INK} strokeWidth="10" fill="none" strokeLinecap="round" /><g className="zn-ball"><circle cx="-31" cy="-55" r="14" fill={INK} /></g></g></g>
        <g transform="translate(248 78)"><g className="zn-antR"><path d="M0 0 Q8 -30 28 -50" stroke={INK} strokeWidth="10" fill="none" strokeLinecap="round" /><g className="zn-ball"><circle cx="31" cy="-55" r="14" fill={INK} /></g></g></g>
        <path d={head} fill={YS} />
        <g clipPath={`url(#${g("cHead")})`}>
          <path d={head} fill={Y} transform="translate(0 -16)" />
          <path d="M76 132 Q96 96 140 88" stroke={YH} strokeWidth="14" fill="none" strokeLinecap="round" />
        </g>
        <circle cx="148" cy="206" r="58" fill={RING} /><circle cx="252" cy="206" r="58" fill={RING} />
        <ellipse cx="78" cy="262" rx="19" ry="12" fill="#FF7E94" opacity=".85" /><ellipse cx="322" cy="262" rx="19" ry="12" fill="#FF7E94" opacity=".85" />
        {asleep ? (<g stroke={INK} strokeWidth="9" strokeLinecap="round" fill="none"><path d="M112 208 Q148 232 184 208" /><path d="M216 208 Q252 232 288 208" /></g>)
          : joy ? (<g stroke={INK} strokeWidth="10" strokeLinecap="round" fill="none"><path d="M112 224 Q148 172 184 224" /><path d="M216 224 Q252 172 288 224" /></g>)
          : (<g className={`zn-eyes ${blink ? "zn-blink" : ""}`}>
            {[148, 252].map((x, i) => (<g key={x}>
              <ellipse cx={x} cy="204" rx="43" ry="50" fill="#fff" />
              <g ref={i ? pupR : pupL}><g transform={`translate(${i ? -4 : 4} ${mood === "think" ? -8 : mood === "oops" ? 6 : -4})`}>
                <ellipse cx={x} cy="208" rx="24" ry="31" fill={INK} /><ellipse cx={x + 7} cy="196" rx="8" ry="9" fill="#fff" />
              </g></g>
            </g>))}
          </g>)}
        {mood === "think" && <g stroke={INK} strokeWidth="8" strokeLinecap="round" fill="none"><path d="M106 136 Q146 120 184 138" /><path d="M216 112 Q256 88 294 118" /></g>}
        {mood === "oops" && <g stroke={INK} strokeWidth="8" strokeLinecap="round" fill="none"><path d="M106 140 Q146 140 184 112" /><path d="M216 112 Q256 140 294 140" /></g>}
        {asleep ? (<ellipse cx="200" cy="274" rx="12" ry="10" fill={BR} />)
          : mood === "oops" ? (<path d="M176 286 Q200 262 224 286" stroke={INK} strokeWidth="9" fill="none" strokeLinecap="round" />)
          : mood === "think" ? (<path d="M180 276 Q202 286 226 270" stroke={INK} strokeWidth="9" fill="none" strokeLinecap="round" />)
          : (<g className={open ? "zn-mouth zn-mouth-open" : "zn-mouth"}>
            <path d="M172 262 Q200 270 228 262 Q226 304 200 304 Q174 304 172 262 Z" fill={BR} />
            <g clipPath={`url(#${g("clipMouth")})`}><ellipse cx="200" cy="306" rx="20" ry="13" fill="#FF7A59" /></g>
            <path d="M168 261 Q200 273 232 261" stroke={OR} strokeWidth="9" fill="none" strokeLinecap="round" />
          </g>)}
      </g>
      {/* arms, in front of the head so a wave is seen */}
      <g transform="translate(104 300)"><g className="zn-armL" style={{ ["--a" as string]: `${armL}deg` }}><rect x="-17" y="-6" width="34" height="74" rx="17" fill={YS} /><rect x="-17" y="-6" width="34" height="68" rx="17" fill={Y} /></g></g>
      <g transform="translate(296 300)"><g className={`zn-armR ${mood === "happy" && wave ? "zn-waving" : ""}`} style={{ ["--a" as string]: `${armR}deg` }}><rect x="-17" y="-6" width="34" height="74" rx="17" fill={YS} /><rect x="-17" y="-6" width="34" height="68" rx="17" fill={Y} /></g></g>

    </g></g>

    {asleep && <g className="zn-zzz" fill="#6b7fd7" fontWeight="900" fontFamily="system-ui, sans-serif"><text x="318" y="96" fontSize="36">z</text><text x="344" y="64" fontSize="27">z</text><text x="364" y="38" fontSize="20">z</text></g>}
    {mood === "think" && <g className="zn-q"><circle cx="344" cy="70" r="30" fill="#fff" stroke="#e5e5e5" strokeWidth="3" /><text x="344" y="82" textAnchor="middle" fontSize="38" fontWeight="900" fill="#1CB0F6" fontFamily="system-ui, sans-serif">?</text></g>}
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
@media (prefers-reduced-motion:reduce){.zn *{animation:none!important;transition:none!important}}
`;
