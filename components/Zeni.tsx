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
  const armR = mood === "cheer" ? -150 : mood === "sleep" ? -6 : mood === "think" ? -35 : mood === "oops" ? -20 : wave ? -140 : -10;
  const armL = mood === "cheer" ? 150 : mood === "think" ? 10 : mood === "oops" ? 140 : mood === "sleep" ? 6 : 10;
  const asleep = mood === "sleep", joy = mood === "cheer";
  const Y = "#FFC800", Y2 = "#F2A200", YL = "#FFE35C", INK = "#2B2118";
  return (<svg ref={root} viewBox="0 0 400 440" width={size} height={Math.round(size * 1.1)} role="img" aria-label={label ?? "Zeni, the Xenia Sprint bee"} className={`zn zn-${mood} ${still ? "zn-still" : ""} ${fx ? `zn-${fx}` : ""}`} onClick={tap} style={{ cursor: interactive ? "pointer" : undefined, overflow: "visible", touchAction: "manipulation", WebkitTapHighlightColor: "transparent" }}>
    <style>{CSS}</style>
    <defs>
      <clipPath id={g("clipBody")}><ellipse cx="200" cy="238" rx="140" ry="150" /></clipPath>
      <clipPath id={g("clipMouth")}><path d="M168 262 Q200 270 232 262 Q228 306 200 306 Q172 306 168 262 Z" /></clipPath>
    </defs>

    <g className="zn-shadow"><ellipse cx="200" cy="420" rx="104" ry="12" fill="#000" opacity=".13" /></g>

    <g className="zn-all"><g className="zn-breathe">
      {/* wings: simple rounded shapes behind the body */}
      <g transform="translate(86 196)"><g className="zn-wingL"><g transform="rotate(-28)"><ellipse cx="-34" cy="-30" rx="44" ry="74" fill="#E4F4FF" /><ellipse cx="-30" cy="-26" rx="26" ry="52" fill="#C9E8FF" opacity=".75" /></g></g></g>
      <g transform="translate(314 196)"><g className="zn-wingR"><g transform="rotate(28)"><ellipse cx="34" cy="-30" rx="44" ry="74" fill="#E4F4FF" /><ellipse cx="30" cy="-26" rx="26" ry="52" fill="#C9E8FF" opacity=".75" /></g></g></g>

      {/* antennae */}
      <g transform="translate(172 100)"><g className="zn-antL"><path d="M0 0 Q-14 -34 -34 -52" stroke={INK} strokeWidth="9" fill="none" strokeLinecap="round" /><g className="zn-ball"><circle cx="-36" cy="-56" r="13" fill={INK} /><circle cx="-40" cy="-60" r="4" fill="#fff" opacity=".5" /></g></g></g>
      <g transform="translate(228 100)"><g className="zn-antR"><path d="M0 0 Q14 -34 34 -52" stroke={INK} strokeWidth="9" fill="none" strokeLinecap="round" /><g className="zn-ball"><circle cx="36" cy="-56" r="13" fill={INK} /><circle cx="32" cy="-60" r="4" fill="#fff" opacity=".5" /></g></g></g>

      {/* feet */}
      {[150, 250].map((x) => (<g key={x}><ellipse cx={x} cy="396" rx="36" ry="17" fill="#E88400" /><ellipse cx={x} cy="391" rx="36" ry="15" fill="#FFA21F" /><ellipse cx={x - 8} cy="385" rx="14" ry="4.5" fill="#FFD08A" opacity=".8" /></g>))}

      {/* the body: one big friendly egg */}
      <ellipse cx="200" cy="238" rx="140" ry="150" fill={Y} />
      <g clipPath={`url(#${g("clipBody")})`}>
        <ellipse cx="262" cy="296" rx="146" ry="136" fill={Y2} opacity=".55" />
        <ellipse cx="190" cy="226" rx="140" ry="146" fill={Y} />
        <ellipse cx="136" cy="130" rx="60" ry="26" fill={YL} opacity=".7" transform="rotate(-30 136 130)" />
        <path d="M40 306 Q200 340 360 306 L360 332 Q200 366 40 332 Z" fill={INK} />
        <path d="M40 350 Q200 384 360 350 L360 376 Q200 410 40 376 Z" fill={INK} />
      </g>

      {/* face, which glides a little ahead of the body when Zeni looks around */}
      <g ref={head} className="zn-headwrap" style={{ transformOrigin: "200px 238px" }}><g transform="translate(0 -18)">
        <circle cx="104" cy="262" r="19" fill="#FF4F8B" opacity=".3" /><circle cx="296" cy="262" r="19" fill="#FF4F8B" opacity=".3" />
        {asleep ? (<g stroke={INK} strokeWidth="8" strokeLinecap="round" fill="none"><path d="M128 214 Q160 236 192 214" /><path d="M208 214 Q240 236 272 214" /></g>)
          : joy ? (<g stroke={INK} strokeWidth="9" strokeLinecap="round" fill="none"><path d="M126 226 Q160 182 194 226" /><path d="M206 226 Q240 182 274 226" /></g>)
          : (<g className={`zn-eyes ${blink ? "zn-blink" : ""}`}>
            {[160, 240].map((x, i) => (<g key={x}>
              <ellipse cx={x} cy="208" rx="39" ry="50" fill="#fff" />
              <g ref={i ? pupR : pupL}>
                <g transform={`translate(0 ${mood === "think" ? -9 : mood === "oops" ? 6 : 0})`}>
                  <ellipse cx={x} cy="216" rx="22" ry="27" fill={INK} />
                  <circle cx={x + 8} cy="204" r="8.5" fill="#fff" /><circle cx={x - 9} cy="228" r="4" fill="#fff" opacity=".9" />
                </g>
              </g>
            </g>))}
          </g>)}
        {mood === "think" && <g stroke={INK} strokeWidth="7" strokeLinecap="round" fill="none"><path d="M124 148 Q154 138 186 150" /><path d="M214 130 Q244 112 276 134" /></g>}
        {mood === "oops" && <g stroke={INK} strokeWidth="7" strokeLinecap="round" fill="none"><path d="M124 150 Q154 150 186 130" /><path d="M214 130 Q246 150 276 150" /></g>}
        {asleep ? (<ellipse cx="200" cy="276" rx="12" ry="10" fill="#7A1F2E" />)
          : mood === "oops" ? (<path d="M176 292 Q200 270 224 292" stroke={INK} strokeWidth="8" fill="none" strokeLinecap="round" />)
          : mood === "think" ? (<path d="M180 282 Q202 292 224 278" stroke={INK} strokeWidth="8" fill="none" strokeLinecap="round" />)
          : (<g className={open ? "zn-mouth zn-mouth-open" : "zn-mouth"}>
            <path d="M168 262 Q200 270 232 262 Q228 306 200 306 Q172 306 168 262 Z" fill="#7A1F2E" />
            <g clipPath={`url(#${g("clipMouth")})`}><ellipse cx="200" cy="304" rx="24" ry="15" fill="#FF8DA6" /></g>
          </g>)}
      </g></g>

      {/* arms: soft round nubs */}
      <g transform="translate(70 300)"><g className="zn-armL" style={{ ["--a" as string]: `${armL}deg` }}><ellipse cx="0" cy="22" rx="21" ry="40" fill={Y} /><ellipse cx="6" cy="34" rx="15" ry="26" fill={Y2} opacity=".5" /></g></g>
      <g transform="translate(330 300)"><g className={`zn-armR ${mood === "happy" && wave ? "zn-waving" : ""}`} style={{ ["--a" as string]: `${armR}deg` }}><ellipse cx="0" cy="22" rx="21" ry="40" fill={Y} /><ellipse cx="-6" cy="34" rx="15" ry="26" fill={Y2} opacity=".5" /></g></g>
    </g></g>

    {asleep && <g className="zn-zzz" fill="#6b7fd7" fontWeight="900" fontFamily="system-ui, sans-serif"><text x="310" y="104" fontSize="36">z</text><text x="336" y="72" fontSize="27">z</text><text x="356" y="46" fontSize="20">z</text></g>}
    {mood === "think" && <g className="zn-q"><circle cx="336" cy="84" r="30" fill="#fff" stroke="#e5e5e5" strokeWidth="3" /><text x="336" y="96" textAnchor="middle" fontSize="38" fontWeight="900" fill="#1899d6" fontFamily="system-ui, sans-serif">?</text></g>}
    {joy && <g className="zn-confetti">{[[40, 90, "#FF4B91"], [350, 110, "#1CB0F6"], [24, 220, "#58CC02"], [372, 240, "#FFC800"], [100, 28, "#FFC800"], [300, 20, "#FF4B91"]].map(([x, y, c], i) => (<rect key={i} x={x as number} y={y as number} width="11" height="19" rx="3" fill={c as string} style={{ animationDelay: `${i * 0.18}s` }} transform={`rotate(${i * 37} ${x} ${y})`} />))}</g>}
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
