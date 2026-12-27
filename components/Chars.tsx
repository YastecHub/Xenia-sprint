"use client";
import { useEffect, useId, useState } from "react";
import { sfx } from "@/lib/sfx";

/** The Xenia cast, drawn in the same flat two-tone style as Zen: Beaker, Capsule, Cranio, Femo, Flexo, Germina, Heartley, Helix, Lungo, Mito, Nephra, Neura, Optic, Scopey and Professor Stetho. */
export type VecChar = "beaker" | "capsule" | "cranio" | "femo" | "flexo" | "germina" | "heartley" | "helix" | "lungo" | "mito" | "nephra" | "neura" | "optic" | "scopey" | "stetho";
export const VEC_NAMES: VecChar[] = ["beaker", "capsule", "cranio", "femo", "flexo", "germina", "heartley", "helix", "lungo", "mito", "nephra", "neura", "optic", "scopey", "stetho"];
const NAME: Record<VecChar, string> = { beaker: "Beaker", capsule: "Capsule", cranio: "Cranio", femo: "Femo", flexo: "Flexo", germina: "Germina", heartley: "Heartley", helix: "Helix", lungo: "Lungo", mito: "Mito", nephra: "Nephra", neura: "Neura", optic: "Optic", scopey: "Scopey", stetho: "Professor Stetho" };
const INK = "#3C3C3C", OR = "#FF9600", ORS = "#E07400", BR = "#7A3B0C";
const c = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const rr = (x: number, y: number, w: number, h: number, r: number) => `M${x + r} ${y}H${x + w - r}a${r} ${r} 0 0 1 ${r} ${r}V${y + h - r}a${r} ${r} 0 0 1 ${-r} ${r}H${x + r}a${r} ${r} 0 0 1 ${-r} ${-r}V${y + r}a${r} ${r} 0 0 1 ${r} ${-r}Z`;

/** A flat shape with a darker bottom edge. */
function Two({ d, main, shade, dy = 12 }: { d: string; main: string; shade: string; dy?: number }) {
  const id = useId().replace(/:/g, "");
  return (<g><path d={d} fill={shade} /><clipPath id={id}><path d={d} /></clipPath><g clipPath={`url(#${id})`}><path d={d} fill={main} transform={`translate(0 ${-dy})`} /></g></g>);
}

function Face({ x = 200, y = 210, s = 1, mood = "happy", blink }: { x?: number; y?: number; s?: number; mood?: string; blink: boolean }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx="-62" cy="30" rx="18" ry="11" fill="#FF7E94" opacity=".8" /><ellipse cx="62" cy="30" rx="18" ry="11" fill="#FF7E94" opacity=".8" />
    <g style={{ transformBox: "fill-box", transformOrigin: "center", transform: blink ? "scaleY(.08)" : "none", transition: "transform .08s" }}>
      {[-40, 40].map((dx) => (<g key={dx}><ellipse cx={dx} cy="0" rx="30" ry="36" fill="#fff" /><ellipse cx={dx + (dx < 0 ? 4 : -4)} cy="4" rx="17" ry="23" fill={INK} /><ellipse cx={dx + (dx < 0 ? 10 : 2)} cy="-6" rx="6" ry="7" fill="#fff" /></g>))}
    </g>
    {mood === "happy" ? (<g><path d="M-22 44 Q0 52 22 44 Q20 80 0 80 Q-20 80 -22 44 Z" fill={BR} /><ellipse cx="0" cy="80" rx="13" ry="9" fill="#FF7A59" /></g>) : null}
  </g>);
}

function Body({ name, blink }: { name: VecChar; blink: boolean }) {
  const f = (p?: { x?: number; y?: number; s?: number }) => <Face {...p} blink={blink} />;
  switch (name) {
    case "beaker": return (<>
      <Two d="M150 70H250V150L322 336Q334 392 280 392H120Q66 392 78 336L150 150Z" main="#B8E8FF" shade="#7CC8F0" />
      <clipPath id="bk"><path d="M150 70H250V150L322 336Q334 392 280 392H120Q66 392 78 336L150 150Z" /></clipPath>
      <g clipPath="url(#bk)"><path d="M60 250 Q130 232 200 250 T340 250 V400 H60Z" fill="#58CC02" /><path d="M60 250 Q130 232 200 250 T340 250 V268 Q270 252 200 268 T60 268Z" fill="#89E219" /></g>
      <rect x="138" y="58" width="124" height="22" rx="11" fill="#E8F7FF" /><circle cx="150" cy="320" r="6" fill="#fff" opacity=".7" /><circle cx="262" cy="300" r="9" fill="#fff" opacity=".6" />
      {f({ y: 270, s: .9 })}</>);
    case "capsule": return (<>
      <Two d={rr(118, 56, 164, 340, 82)} main="#fff" shade="#DDE3EA" />
      <clipPath id="cp"><path d={rr(118, 56, 164, 340, 82)} /></clipPath>
      <g clipPath="url(#cp)"><rect x="100" y="40" width="200" height="170" fill="#FF4B4B" /><rect x="100" y="198" width="200" height="14" fill="#C93636" /><ellipse cx="156" cy="120" rx="12" ry="34" fill="#fff" opacity=".35" /></g>
      {f({ y: 250, s: .85 })}</>);
    case "cranio": return (<>
      <Two d="M64 196C64 100 128 56 200 56S336 100 336 196C336 244 306 262 294 284V342Q294 366 270 366H130Q106 366 106 342V284C94 262 64 244 64 196Z" main="#F6F2E4" shade="#D9D2B8" />
      <path d="M160 366V332M200 366V332M240 366V332" stroke="#D9D2B8" strokeWidth="6" strokeLinecap="round" /><path d="M192 262l8 -14l8 14Z" fill="#B7AE92" />
      {f({ y: 196, s: .95 })}</>);
    case "femo": return (<>
      <Two d={rr(150, 90, 100, 250, 30)} main="#F8EBD2" shade="#E0CCA2" />
      {[[150, 92], [250, 92], [150, 338], [250, 338]].map(([x, y], i) => <Two key={i} d={c(x, y, 44)} main="#F8EBD2" shade="#E0CCA2" dy={8} />)}
      {f({ y: 222, s: .85 })}</>);
    case "flexo": return (<>
      <Two d="M200 60C290 56 340 120 332 210C326 300 290 388 200 388C110 388 74 300 68 210C60 120 110 64 200 60Z" main="#FF6B6B" shade="#D94A4A" />
      <path d="M118 150Q104 230 126 320M282 150Q296 230 274 320" stroke="#D94A4A" strokeWidth="7" fill="none" strokeLinecap="round" /><rect x="96" y="104" width="208" height="26" rx="13" fill="#fff" /><rect x="96" y="104" width="208" height="8" rx="4" fill="#E3E3E3" opacity=".7" />
      {f({ y: 230, s: .95 })}</>);
    case "germina": return (<>
      {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2, x = 200 + Math.cos(a) * 150, y = 220 + Math.sin(a) * 150; return <g key={i}><path d={`M200 220L${x} ${y}`} stroke="#3FA300" strokeWidth="16" strokeLinecap="round" /><circle cx={x} cy={y} r="17" fill="#3FA300" /></g>; })}
      <Two d={c(200, 220, 130)} main="#7BE02B" shade="#52B000" /><ellipse cx="150" cy="130" rx="30" ry="14" fill="#fff" opacity=".3" transform="rotate(-30 150 130)" />
      {f({ y: 218 })}</>);
    case "heartley": return (<>
      <Two d="M200 384C70 296 38 206 58 144C78 82 160 72 200 134C240 72 322 82 342 144C362 206 330 296 200 384Z" main="#FF5A7A" shade="#D93358" />
      <ellipse cx="110" cy="130" rx="26" ry="14" fill="#fff" opacity=".4" transform="rotate(-35 110 130)" />
      {f({ y: 200, s: .95 })}</>);
    case "helix": return (<>
      <Two d={rr(110, 60, 180, 336, 90)} main="#B57CFF" shade="#8E4FE0" />
      <clipPath id="hx"><path d={rr(110, 60, 180, 336, 90)} /></clipPath>
      <g clipPath="url(#hx)" fill="none" strokeLinecap="round"><path d="M140 80C250 140 150 190 260 250S150 330 260 390" stroke="#fff" strokeWidth="9" opacity=".75" /><path d="M260 80C150 140 250 190 140 250S250 330 140 390" stroke="#E9D5FF" strokeWidth="9" opacity=".75" /></g>
      {f({ y: 196, s: .8 })}</>);
    case "lungo": return (<>
      <rect x="182" y="40" width="36" height="120" rx="18" fill="#8E8E99" />
      <Two d="M190 110C100 100 56 190 62 300C66 360 110 388 160 380C196 374 198 330 198 300V140Z" main="#FF9DB0" shade="#E3708A" />
      <Two d="M210 110C300 100 344 190 338 300C334 360 290 388 240 380C204 374 202 330 202 300V140Z" main="#FF9DB0" shade="#E3708A" />
      {f({ y: 250, s: .78 })}</>);
    case "mito": return (<>
      <Two d={rr(50, 110, 300, 250, 125)} main="#FFA83D" shade="#E07F00" />
      <path d="M96 170Q116 220 96 270M304 170Q284 220 304 270M140 330Q170 300 200 330T260 330" stroke="#E07F00" strokeWidth="9" fill="none" strokeLinecap="round" opacity=".8" />
      {f({ y: 218, s: .95 })}</>);
    case "nephra": return (<>
      <Two d="M150 66C70 72 46 170 64 262C80 340 140 392 220 376C300 360 336 296 300 238C276 198 304 156 286 112C268 68 206 60 150 66Z" main="#F2765F" shade="#CC513C" />
      <ellipse cx="100" cy="140" rx="22" ry="12" fill="#fff" opacity=".35" transform="rotate(-40 100 140)" />
      {f({ y: 216, s: .95 })}</>);
    case "neura": return (<>
      <Two d="M200 64C250 40 316 64 330 120C366 138 372 200 344 232C360 278 322 330 276 328C250 372 176 372 150 330C100 336 54 296 64 244C34 212 44 148 82 128C92 76 152 44 200 64Z" main="#FFA5CE" shade="#E678AE" />
      <path d="M200 70V200M120 120Q150 150 130 190M280 120Q250 150 270 190M110 250Q150 240 160 280M290 250Q250 240 240 280" stroke="#E678AE" strokeWidth="8" fill="none" strokeLinecap="round" />
      {f({ y: 232, s: .85 })}</>);
    case "optic": return (<>
      <Two d={c(200, 220, 150)} main="#fff" shade="#D9E2EC" />
      <path d="M70 180Q100 190 110 220M330 180Q300 190 290 220M90 300Q120 290 134 270" stroke="#FF8A8A" strokeWidth="5" fill="none" strokeLinecap="round" />
      <circle cx="200" cy="190" r="66" fill="#1CB0F6" /><circle cx="200" cy="190" r="66" fill="none" stroke="#1899D6" strokeWidth="8" /><circle cx="200" cy="190" r="32" fill={INK} /><circle cx="222" cy="166" r="14" fill="#fff" /><circle cx="184" cy="214" r="6" fill="#fff" opacity=".8" />
      <path d="M170 300Q200 322 230 300Q226 336 200 336Q174 336 170 300Z" fill={BR} /><ellipse cx="108" cy="276" rx="18" ry="11" fill="#FF7E94" opacity=".8" /><ellipse cx="292" cy="276" rx="18" ry="11" fill="#FF7E94" opacity=".8" /></>);
    case "scopey": return (<>
      <path d="M296 120C380 130 396 300 320 340" stroke="#3B3F4A" strokeWidth="26" fill="none" strokeLinecap="round" />
      <Two d={rr(60, 350, 280, 42, 21)} main="#4A4F5E" shade="#33373F" dy={8} />
      <rect x="176" y="22" width="48" height="50" rx="12" fill="#3B3F4A" />
      <Two d={rr(130, 60, 140, 250, 50)} main="#1CB0F6" shade="#1590C8" />
      <rect x="168" y="304" width="64" height="46" rx="10" fill="#3B3F4A" />
      {f({ y: 168, s: .85 })}</>);
    case "stetho": return (<>
      <Two d={rr(96, 120, 208, 268, 70)} main="#F7F9FC" shade="#D3DBE6" />
      <path d="M128 130C120 230 164 270 200 270C236 270 280 230 272 130" stroke="#3C4B5E" strokeWidth="9" fill="none" strokeLinecap="round" /><circle cx="200" cy="296" r="19" fill="#C9D1DC" stroke="#3C4B5E" strokeWidth="7" />
      <Two d={c(200, 140, 108)} main="#FFD7B0" shade="#E7B589" dy={10} />
      <path d="M96 104Q110 40 200 36Q290 40 304 104Q250 70 200 78Q150 70 96 104Z" fill="#C9CED6" />
      <g stroke="#B8860B" strokeWidth="6" fill="none"><circle cx="160" cy="146" r="30" /><circle cx="240" cy="146" r="30" /><path d="M190 146H210" /></g>
      <g transform="translate(200 146)"><g style={{ transformBox: "fill-box", transformOrigin: "center", transform: blink ? "scaleY(.1)" : "none", transition: "transform .08s" }}>{[-40, 40].map((dx) => <g key={dx}><ellipse cx={dx} cy="0" rx="19" ry="22" fill="#fff" /><ellipse cx={dx + (dx < 0 ? 3 : -3)} cy="3" rx="10" ry="14" fill={INK} /><circle cx={dx + (dx < 0 ? 7 : 1)} cy="-4" r="4" fill="#fff" /></g>)}</g></g>
      <path d="M172 196Q200 216 228 196" stroke={INK} strokeWidth="8" fill="none" strokeLinecap="round" /><path d="M176 182Q200 172 224 182Q200 194 176 182Z" fill="#C9CED6" />
      <path d="M188 232l12 14l12 -14l-12 -8Z" fill="#FF4B4B" /></>);
  }
}

const FACE_Y: Record<VecChar, number> = { beaker: 270, capsule: 250, cranio: 196, femo: 222, flexo: 230, germina: 218, heartley: 200, helix: 196, lungo: 250, mito: 218, nephra: 216, neura: 232, optic: 220, scopey: 168, stetho: 150 };

export function Char({ name, size = 96, still = false, label, motion, face = false }: { name: VecChar; size?: number; still?: boolean; label?: string; motion?: "bob" | "sway" | "hop"; face?: boolean }) {
  const [blink, setBlink] = useState(false); const [hop, setHop] = useState(0);
  if (face) still = true;
  useEffect(() => {
    if (still) return;
    let t: ReturnType<typeof setTimeout>;
    const next = () => { t = setTimeout(() => { setBlink(true); setTimeout(() => setBlink(false), 130); next(); }, 2200 + Math.random() * 3000); };
    next(); return () => clearTimeout(t);
  }, [still]);
  const fy = FACE_Y[name];
  const anim = still ? "none" : motion === "hop" ? "chHop 1.4s ease-in-out infinite" : motion === "sway" ? "chSway 3s ease-in-out infinite" : "chBob 2.8s ease-in-out infinite";
  const w = Math.round(size / 1.1);
  return (<svg viewBox={face ? `50 ${fy - 150} 300 300` : "0 0 400 440"} width={face ? size : w} height={size} role="img" aria-label={label ?? NAME[name]} onClick={() => { if (still) return; setHop((n) => n + 1); try { sfx.pop(); } catch { /* no sound */ } }} style={{ overflow: face ? "hidden" : "visible", cursor: still ? undefined : "pointer", touchAction: "manipulation", flexShrink: 0 }}>
    <style>{`.chb{transform-box:view-box;transform-origin:200px 420px}@keyframes chBob{0%,100%{transform:translateY(0) scale(1,1)}50%{transform:translateY(-9px) scale(.985,1.02)}}@keyframes chSway{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}@keyframes chHop{0%,100%{transform:translateY(0)}40%{transform:translateY(-26px)}}@keyframes chTap{0%{transform:scale(1.1,.88)}30%{transform:translateY(-50px) scale(.95,1.08)}60%{transform:translateY(-14px)}80%{transform:scale(1.06,.94)}100%{transform:none}}@media (prefers-reduced-motion:reduce){.chb,.cht{animation:none!important}}`}</style>
    <ellipse cx="200" cy="428" rx="96" ry="9" fill="#000" opacity=".09" />
    <g key={hop} className="cht" style={{ transformBox: "view-box", transformOrigin: "200px 420px", animation: hop ? "chTap .7s cubic-bezier(.3,.8,.4,1)" : undefined }}>
      <g className="chb" style={{ animation: anim }}>
        {!face && <g><rect x="120" y="398" width="64" height="26" rx="13" fill={ORS} /><rect x="120" y="394" width="64" height="26" rx="13" fill={OR} /><rect x="216" y="398" width="64" height="26" rx="13" fill={ORS} /><rect x="216" y="394" width="64" height="26" rx="13" fill={OR} /></g>}
        <Body name={name} blink={blink} />
      </g>
    </g>
  </svg>);
}
