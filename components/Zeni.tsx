"use client";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { sfx } from "@/lib/sfx";

export type ZeniMood = "happy" | "cheer" | "sleep" | "think" | "oops";

/**
 * Zeni, the Xenia Sprint bee, drawn as a layered vector character and rigged with CSS: breathing, wing flutter, a waving arm,
 * springy antennae, random blinks, eyes and head that follow your finger, and a jump with sparkles and hearts when tapped.
 * Tap three times quickly and Zeni does a spin.
 */
export function Zeni({ mood = "happy", size = 200, wave = true, doctor = true, interactive = true, still = false, label }: { mood?: ZeniMood; size?: number; wave?: boolean; doctor?: boolean; interactive?: boolean; still?: boolean; label?: string }) {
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
    head.current?.style.setProperty("transform", `rotate(${c.x * 4}deg) translate(${c.x * 5}px, ${c.y * 2}px)`);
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
  const armR = mood === "cheer" ? -142 : mood === "sleep" ? -8 : mood === "think" ? -40 : mood === "oops" ? -30 : wave ? -132 : -12;
  const armL = mood === "cheer" ? 142 : mood === "think" ? 20 : mood === "oops" ? 150 : mood === "sleep" ? 8 : 14;
  const eyesClosedHappy = mood === "cheer";
  const asleep = mood === "sleep";
  return (<svg ref={root} viewBox="0 0 400 440" width={size} height={Math.round(size * 1.1)} role="img" aria-label={label ?? "Zeni, the Xenia Sprint bee"} className={`zn zn-${mood} ${still ? "zn-still" : ""} ${fx ? `zn-${fx}` : ""}`} onClick={tap} style={{ cursor: interactive ? "pointer" : undefined, overflow: "visible", touchAction: "manipulation", WebkitTapHighlightColor: "transparent" }}>
    <style>{CSS}</style>
    <defs>
      <radialGradient id={g("head")} cx=".36" cy=".26" r=".95"><stop offset="0" stopColor="#FFF0A6" /><stop offset=".3" stopColor="#FFD92E" /><stop offset=".72" stopColor="#FFBB00" /><stop offset="1" stopColor="#E08E00" /></radialGradient>
      <radialGradient id={g("body")} cx=".34" cy=".22" r="1"><stop offset="0" stopColor="#FFEB8C" /><stop offset=".35" stopColor="#FFD21F" /><stop offset=".8" stopColor="#F5A800" /><stop offset="1" stopColor="#D88300" /></radialGradient>
      <linearGradient id={g("stripe")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3b3024" /><stop offset="1" stopColor="#17110b" /></linearGradient>
      <linearGradient id={g("wing")} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFFFFF" stopOpacity=".95" /><stop offset="1" stopColor="#BFE3FF" stopOpacity=".72" /></linearGradient>
      <radialGradient id={g("eye")} cx=".4" cy=".35" r=".8"><stop offset=".7" stopColor="#FFFFFF" /><stop offset="1" stopColor="#E3EAF3" /></radialGradient>
      <radialGradient id={g("cheek")} cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#FF6F9C" stopOpacity=".75" /><stop offset="1" stopColor="#FF6F9C" stopOpacity="0" /></radialGradient>
      <linearGradient id={g("mouth")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8E1F40" /><stop offset="1" stopColor="#560F27" /></linearGradient>
      <radialGradient id={g("ball")} cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#FFF4B8" /><stop offset=".5" stopColor="#FFC400" /><stop offset="1" stopColor="#E08A00" /></radialGradient>
      <radialGradient id={g("metal")} cx=".35" cy=".3" r=".9"><stop offset="0" stopColor="#FFFFFF" /><stop offset=".5" stopColor="#B4BDCB" /><stop offset="1" stopColor="#59616F" /></radialGradient>
      <radialGradient id={g("hand")} cx=".35" cy=".3" r=".9"><stop offset="0" stopColor="#5a4a38" /><stop offset="1" stopColor="#1d1710" /></radialGradient>
      <filter id={g("blur")} x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="7" /></filter>
      <filter id={g("soft")} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2" /></filter>
      <clipPath id={g("clipBody")}><ellipse cx="200" cy="336" rx="80" ry="70" /></clipPath>
      <clipPath id={g("clipMouth")}><path d="M162 214 Q200 226 238 214 Q233 264 200 264 Q167 264 162 214 Z" /></clipPath>
    </defs>

    {/* ground shadow */}
    <g className="zn-shadow"><ellipse cx="200" cy="420" rx="96" ry="13" fill="#000" opacity=".22" filter={`url(#${g("blur")})`} /></g>

    <g className="zn-all"><g className="zn-breathe">
      {/* wings, behind everything */}
      <g transform="translate(150 268)"><g className="zn-wingL"><g transform="rotate(-34)"><ellipse cx="-58" cy="-4" rx="66" ry="30" fill={`url(#${g("wing")})`} stroke="#fff" strokeOpacity=".9" strokeWidth="3" /><path d="M-100 -6 Q-60 -14 -14 -4" stroke="#fff" strokeOpacity=".7" strokeWidth="2.5" fill="none" strokeLinecap="round" /><ellipse cx="-78" cy="-12" rx="22" ry="7" fill="#fff" opacity=".55" /></g></g></g>
      <g transform="translate(250 268)"><g className="zn-wingR"><g transform="rotate(34)"><ellipse cx="58" cy="-4" rx="66" ry="30" fill={`url(#${g("wing")})`} stroke="#fff" strokeOpacity=".9" strokeWidth="3" /><path d="M100 -6 Q60 -14 14 -4" stroke="#fff" strokeOpacity=".7" strokeWidth="2.5" fill="none" strokeLinecap="round" /><ellipse cx="78" cy="-12" rx="22" ry="7" fill="#fff" opacity=".55" /></g></g></g>

      {/* legs and feet */}
      {[158, 242].map((x) => (<g key={x}><rect x={x - 8} y="386" width="16" height="22" rx="7" fill="#2a2118" /><ellipse cx={x} cy="408" rx="30" ry="13" fill="#1d1710" /><ellipse cx={x - 9} cy="404" rx="11" ry="3.6" fill="#fff" opacity=".22" /></g>))}

      {/* body with stripes */}
      <ellipse cx="200" cy="336" rx="80" ry="70" fill={`url(#${g("body")})`} />
      <g clipPath={`url(#${g("clipBody")})`}>
        <path d="M110 320 Q200 344 290 320 L290 346 Q200 370 110 346 Z" fill={`url(#${g("stripe")})`} />
        <path d="M110 372 Q200 396 290 372 L290 410 L110 410 Z" fill={`url(#${g("stripe")})`} />
        <ellipse cx="160" cy="290" rx="34" ry="14" fill="#fff" opacity=".35" transform="rotate(-18 160 290)" filter={`url(#${g("soft")})`} />
        <path d="M262 300 Q292 340 262 392" stroke="#9a5a00" strokeOpacity=".22" strokeWidth="14" fill="none" strokeLinecap="round" />
      </g>

      {/* stethoscope */}
      {doctor && <g><path d="M148 266 Q200 360 252 266" stroke="#39404d" strokeWidth="7" fill="none" strokeLinecap="round" /><path d="M148 266 Q200 360 252 266" stroke="#fff" strokeOpacity=".25" strokeWidth="2" fill="none" strokeLinecap="round" transform="translate(-1 -2)" /><circle cx="200" cy="316" r="13" fill={`url(#${g("metal")})`} stroke="#39404d" strokeWidth="3.5" /><circle cx="200" cy="316" r="5" fill="#59616F" /></g>}

      {/* left arm (viewer's left) */}
      <g transform="translate(130 300)"><g className="zn-armL" style={{ ["--a" as string]: `${armL}deg` }}>
        <rect x="-14" y="-8" width="28" height="64" rx="14" fill={`url(#${g("body")})`} /><circle cx="0" cy="58" r="16" fill={`url(#${g("hand")})`} /><ellipse cx="-5" cy="52" rx="5" ry="3.4" fill="#fff" opacity=".35" />
      </g></g>

      {/* head group */}
      <g transform="translate(0 0)"><g ref={head} className="zn-headwrap" style={{ transformOrigin: "200px 275px" }}>
        {/* antennae */}
        <g transform="translate(170 84)"><g className="zn-antL"><path d="M0 0 Q-22 -36 -40 -54" stroke="#2a2118" strokeWidth="7" fill="none" strokeLinecap="round" /><g className="zn-ball"><circle cx="-42" cy="-58" r="14" fill={`url(#${g("ball")})`} /><circle cx="-47" cy="-63" r="4.5" fill="#fff" opacity=".8" /></g></g></g>
        <g transform="translate(230 84)"><g className="zn-antR"><path d="M0 0 Q22 -36 40 -54" stroke="#2a2118" strokeWidth="7" fill="none" strokeLinecap="round" /><g className="zn-ball"><circle cx="42" cy="-58" r="14" fill={`url(#${g("ball")})`} /><circle cx="37" cy="-63" r="4.5" fill="#fff" opacity=".8" /></g></g></g>

        <ellipse cx="200" cy="176" rx="122" ry="106" fill={`url(#${g("head")})`} />
        <ellipse cx="148" cy="108" rx="52" ry="19" fill="#fff" opacity=".42" transform="rotate(-24 148 108)" filter={`url(#${g("soft")})`} />
        <path d="M296 120 Q326 190 280 262" stroke="#b36a00" strokeOpacity=".2" strokeWidth="16" fill="none" strokeLinecap="round" />

        {/* cheeks */}
        <ellipse cx="108" cy="212" rx="26" ry="17" fill={`url(#${g("cheek")})`} /><ellipse cx="292" cy="212" rx="26" ry="17" fill={`url(#${g("cheek")})`} />

        {/* eyes */}
        {asleep ? (<g stroke="#2a2118" strokeWidth="7" strokeLinecap="round" fill="none"><path d="M128 176 Q158 196 188 176" /><path d="M212 176 Q242 196 272 176" /></g>)
          : eyesClosedHappy ? (<g stroke="#2a2118" strokeWidth="8" strokeLinecap="round" fill="none"><path d="M128 184 Q158 150 188 184" /><path d="M212 184 Q242 150 272 184" /></g>)
          : (<g className={`zn-eyes ${blink ? "zn-blink" : ""}`}>
            {[158, 242].map((x, i) => (<g key={x}>
              <ellipse cx={x} cy="174" rx="32" ry="39" fill={`url(#${g("eye")})`} stroke="#3a2c14" strokeOpacity=".28" strokeWidth="2.5" />
              <g ref={i ? pupR : pupL} style={{ transition: "none" }}>
                <g transform={`translate(0 ${mood === "think" ? -6 : mood === "oops" ? 4 : 0})`}>
                  <ellipse cx={x} cy="180" rx="19" ry="22" fill="#1d1a16" />
                  <circle cx={x + 8} cy="169" r="7.5" fill="#fff" /><circle cx={x - 8} cy="192" r="3.6" fill="#fff" opacity=".9" />
                </g>
              </g>
            </g>))}
          </g>)}

        {/* brows */}
        <g stroke="#2a2118" strokeWidth="7.5" strokeLinecap="round" fill="none">
          {mood === "think" ? (<><path d="M128 132 Q156 124 184 134" /><path d="M216 118 Q244 100 272 120" /></>)
            : mood === "oops" ? (<><path d="M128 130 Q156 130 186 112" /><path d="M214 112 Q244 130 272 130" /></>)
            : mood === "cheer" ? (<><path d="M130 124 Q158 104 186 122" /><path d="M214 122 Q242 104 270 124" /></>)
            : asleep ? null
            : (<><path d="M130 128 Q158 110 186 126" /><path d="M214 126 Q242 110 270 128" /></>)}
        </g>

        {/* mouth */}
        {asleep ? (<ellipse cx="200" cy="236" rx="11" ry="9" fill={`url(#${g("mouth")})`} />)
          : mood === "oops" ? (<path d="M172 244 Q200 224 228 244" stroke="#2a2118" strokeWidth="7" fill="none" strokeLinecap="round" />)
          : mood === "think" ? (<path d="M176 236 Q200 246 226 230" stroke="#2a2118" strokeWidth="7" fill="none" strokeLinecap="round" />)
          : (<g className={open ? "zn-mouth zn-mouth-open" : "zn-mouth"}>
            <path d="M162 214 Q200 226 238 214 Q233 264 200 264 Q167 264 162 214 Z" fill={`url(#${g("mouth")})`} />
            <g clipPath={`url(#${g("clipMouth")})`}><rect x="176" y="212" width="48" height="13" rx="5" fill="#fff" /><ellipse cx="200" cy="258" rx="26" ry="14" fill="#FF8DA6" /></g>
            <path d="M162 214 Q200 226 238 214" stroke="#2a2118" strokeWidth="4" fill="none" strokeLinecap="round" />
          </g>)}
      </g></g>

      {/* right arm: the waving one */}
      <g transform="translate(270 300)"><g className={`zn-armR ${mood === "happy" && wave ? "zn-waving" : ""}`} style={{ ["--a" as string]: `${armR}deg` }}>
        <rect x="-14" y="-8" width="28" height="64" rx="14" fill={`url(#${g("body")})`} /><circle cx="0" cy="58" r="16" fill={`url(#${g("hand")})`} /><ellipse cx="-5" cy="52" rx="5" ry="3.4" fill="#fff" opacity=".35" />
      </g></g>
    </g></g>

    {/* extras */}
    {asleep && <g className="zn-zzz" fill="#6b7fd7" fontWeight="900" fontFamily="system-ui, sans-serif"><text x="292" y="92" fontSize="34">z</text><text x="318" y="62" fontSize="26">z</text><text x="338" y="38" fontSize="20">z</text></g>}
    {mood === "think" && <g className="zn-q"><circle cx="318" cy="70" r="30" fill="#fff" stroke="#e5e5e5" strokeWidth="3" /><text x="318" y="82" textAnchor="middle" fontSize="38" fontWeight="900" fill="#1899d6" fontFamily="system-ui, sans-serif">?</text></g>}
    {mood === "cheer" && <g className="zn-confetti">{[[70, 70, "#FF4B91"], [330, 90, "#1CB0F6"], [48, 200, "#58CC02"], [352, 220, "#FFC800"], [110, 30, "#FFC800"], [296, 24, "#FF4B91"]].map(([x, y, c], i) => (<rect key={i} x={x as number} y={y as number} width="10" height="18" rx="3" fill={c as string} style={{ animationDelay: `${i * 0.18}s` }} transform={`rotate(${i * 37} ${x} ${y})`} />))}</g>}
    {burst > 0 && <g key={burst} className="zn-burst" aria-hidden>
      {[[-90, -40, "✦", "#FFC800"], [90, -60, "✦", "#FFC800"], [0, -130, "♥", "#FF4B91"], [-60, -110, "✦", "#fff"], [70, -110, "♥", "#FF4B91"]].map(([dx, dy, ch, c], i) => (<text key={i} x="200" y="180" fontSize={i % 2 ? 30 : 38} fill={c as string} textAnchor="middle" style={{ ["--dx" as string]: `${dx}px`, ["--dy" as string]: `${dy}px`, animationDelay: `${i * 0.05}s` }}>{ch}</text>))}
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
.zn .zn-wingL{transform-origin:0 0;animation:znFlapL .14s ease-in-out infinite alternate}
.zn .zn-wingR{transform-origin:0 0;animation:znFlapR .14s ease-in-out infinite alternate}
.zn-sleep .zn-wingL,.zn-sleep .zn-wingR{animation:none}
.zn-hop .zn-wingL,.zn-hop .zn-wingR,.zn-spin .zn-wingL,.zn-spin .zn-wingR,.zn-cheer .zn-wingL,.zn-cheer .zn-wingR{animation-duration:.07s}
@keyframes znFlapL{from{transform:rotate(10deg)}to{transform:rotate(-14deg)}}
@keyframes znFlapR{from{transform:rotate(-10deg)}to{transform:rotate(14deg)}}
.zn .zn-armR,.zn .zn-armL{transform:rotate(var(--a));transition:transform .45s cubic-bezier(.3,1.5,.5,1)}
.zn .zn-armR{transform-origin:0 0}.zn .zn-armL{transform-origin:0 0}
.zn .zn-waving{animation:znWave .55s ease-in-out infinite alternate}
@keyframes znWave{from{transform:rotate(-122deg)}to{transform:rotate(-152deg)}}
.zn-cheer .zn-armR,.zn-cheer .zn-armL{animation:znCheerArm .5s ease-in-out infinite alternate}
@keyframes znCheerArm{from{transform:rotate(calc(var(--a) - 8deg))}to{transform:rotate(calc(var(--a) + 8deg))}}
.zn .zn-antL{transform-origin:0 0;animation:znAntL 2.4s ease-in-out infinite}
.zn .zn-antR{transform-origin:0 0;animation:znAntR 2.4s ease-in-out .35s infinite}
@keyframes znAntL{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(7deg)}}
@keyframes znAntR{0%,100%{transform:rotate(5deg)}50%{transform:rotate(-7deg)}}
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
