"use client";
import { useEffect, useId, useRef, useState } from "react";
import { sfx } from "@/lib/sfx";

/**
 * The Xenia cast: friendly students, drawn in the same flat two-tone style as Zen. They are for everyone (JUPEB, medicine, statistics and more).
 * The keys keep their old names so saved profile pictures still work; each key is now a person.
 */
export type VecChar = "beaker" | "capsule" | "cranio" | "femo" | "flexo" | "germina" | "heartley" | "helix" | "lungo" | "mito" | "nephra" | "neura" | "optic" | "scopey" | "stetho";
export const VEC_NAMES: VecChar[] = ["beaker", "capsule", "cranio", "femo", "flexo", "germina", "heartley", "helix", "lungo", "mito", "nephra", "neura", "optic", "scopey", "stetho"];
type Hair = "short" | "afro" | "curly" | "bun" | "ponytail" | "braids" | "locs" | "hijab" | "cap" | "bald";
type Spec = { name: string; skin: string; hair: string; style: Hair; shirt: string; glasses?: boolean; beard?: boolean; cap?: string; hijab?: string; iris?: string };
const SPEC: Record<VecChar, Spec> = {
  beaker: { name: "Ada", skin: "#8D5A3B", hair: "#241711", style: "afro", shirt: "#58CC02", glasses: true },
  capsule: { name: "Tunde", skin: "#B07A52", hair: "#241711", style: "short", shirt: "#FF4B4B" },
  cranio: { name: "Amina", skin: "#C68E63", hair: "#241711", style: "hijab", shirt: "#CE82FF", hijab: "#7C5CFC" },
  femo: { name: "Chidi", skin: "#6B4226", hair: "#1A1210", style: "bald", shirt: "#1CB0F6", beard: true },
  flexo: { name: "Bayo", skin: "#8D5A3B", hair: "#241711", style: "cap", shirt: "#FF6B6B", cap: "#FF9600" },
  germina: { name: "Ngozi", skin: "#5E3720", hair: "#16100C", style: "braids", shirt: "#FFC800" },
  heartley: { name: "Zainab", skin: "#A56B45", hair: "#241711", style: "ponytail", shirt: "#FF5A7A" },
  helix: { name: "Emeka", skin: "#7A4B2E", hair: "#1A1210", style: "curly", shirt: "#8E4FE0", glasses: true },
  lungo: { name: "Tobi", skin: "#D9A073", hair: "#4A2E1B", style: "short", shirt: "#2DD4BF" },
  mito: { name: "Sade", skin: "#8D5A3B", hair: "#241711", style: "bun", shirt: "#FFA83D" },
  nephra: { name: "Kemi", skin: "#B5764B", hair: "#1A1210", style: "locs", shirt: "#F2765F" },
  neura: { name: "Ife", skin: "#F2C9A0", hair: "#7A4A2A", style: "curly", shirt: "#FFA5CE" },
  optic: { name: "Yusuf", skin: "#A9714B", hair: "#1A1210", style: "short", shirt: "#34D399", glasses: true, beard: true },
  scopey: { name: "Kunle", skin: "#6B4226", hair: "#1A1210", style: "short", shirt: "#F7F9FC", glasses: true },
  stetho: { name: "Professor Ade", skin: "#C68E63", hair: "#C9CED6", style: "short", shirt: "#3C4B5E", glasses: true, beard: true },
};
export const CHAR_LABEL: Record<VecChar, string> = Object.fromEntries(VEC_NAMES.map((k) => [k, SPEC[k].name])) as Record<VecChar, string>;

const INK = "#3A2417", MOUTH = "#7A2E1B";
const darken = (hex: string, f: number) => { const n = parseInt(hex.slice(1), 16); const ch = (s: number) => Math.round(((n >> s) & 255) * (1 - f)); return `#${[16, 8, 0].map((s) => ch(s).toString(16).padStart(2, "0")).join("")}`; };
const rr = (x: number, y: number, w: number, h: number, r: number) => `M${x + r} ${y}H${x + w - r}a${r} ${r} 0 0 1 ${r} ${r}V${y + h - r}a${r} ${r} 0 0 1 ${-r} ${r}H${x + r}a${r} ${r} 0 0 1 ${-r} ${-r}V${y + r}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
const HEAD = "M90 172C90 100 140 62 200 62S310 100 310 172C310 236 262 280 200 280S90 236 90 172Z";

function Two({ d, main, shade, dy = 10 }: { d: string; main: string; shade: string; dy?: number }) {
  const id = useId().replace(/:/g, "");
  return (<g><path d={d} fill={shade} /><clipPath id={id}><path d={d} /></clipPath><g clipPath={`url(#${id})`}><path d={d} fill={main} transform={`translate(0 ${-dy})`} /></g></g>);
}

function HairBack({ s }: { s: Spec }) {
  const h = s.hair, d = darken(h, 0.18);
  switch (s.style) {
    case "afro": return <circle cx="200" cy="138" r="132" fill={h} />;
    case "ponytail": return <g><ellipse cx="336" cy="214" rx="26" ry="74" transform="rotate(-14 336 214)" fill={h} /><circle cx="318" cy="150" r="13" fill="#FF9600" /></g>;
    case "braids": return <g>{[78, 322].map((x) => <g key={x}><path d={rr(x - 15, 150, 30, 170, 15)} fill={h} />{[190, 226, 262, 298].map((y) => <path key={y} d={`M${x - 14} ${y}H${x + 14}`} stroke={d} strokeWidth="4" />)}<circle cx={x} cy="322" r="9" fill="#FF4B91" /></g>)}</g>;
    case "locs": return <g>{[[76, 150, 130], [100, 170, 150], [324, 150, 130], [300, 170, 150]].map(([x, y, l]) => <path key={`${x}`} d={rr(x - 11, y, 22, l, 11)} fill={h} />)}</g>;
    case "hijab": return <path d="M68 184C60 92 130 44 200 44S340 92 332 184C336 262 300 332 262 346L138 346C100 332 64 262 68 184Z" fill={s.hijab} />;
    default: return null;
  }
}
function HairFront({ s }: { s: Spec }) {
  const h = s.hair;
  const fringe = "M88 172C80 94 138 54 200 54S320 94 312 172C298 132 262 112 214 108C182 126 130 118 88 172Z";
  switch (s.style) {
    case "short": case "ponytail": case "braids": case "locs": return <path d={fringe} fill={h} />;
    case "afro": return <path d="M92 164C92 100 140 70 200 70S308 100 308 164C294 130 262 114 214 112C180 128 130 120 92 164Z" fill={h} />;
    case "curly": return <g fill={h}><path d={fringe} />{[[118, 92], [156, 70], [200, 62], [244, 70], [282, 92], [96, 134], [304, 134]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="30" />)}</g>;
    case "bun": return <g fill={h}><circle cx="200" cy="40" r="34" /><path d={fringe} /></g>;
    case "cap": return <g><path d="M92 156C88 72 150 40 200 40S312 72 308 156Z" fill={s.cap} /><path d="M92 156C88 72 150 40 200 40" fill="none" stroke="#fff" strokeOpacity=".25" strokeWidth="6" strokeLinecap="round" /><path d={rr(84, 142, 232, 24, 12)} fill={darken(s.cap ?? "#FF9600", 0.22)} /><circle cx="200" cy="40" r="9" fill={darken(s.cap ?? "#FF9600", 0.22)} /></g>;
    case "hijab": return <path d="M104 138C132 92 268 92 296 138C276 112 230 100 200 100C170 100 124 112 104 138Z" fill={darken(s.hijab ?? "#7C5CFC", 0.14)} />;
    default: return null;
  }
}

function Person({ name, blink, gaze, brow, open, waving, face }: { name: VecChar; blink: boolean; gaze: [number, number]; brow: number; open: boolean; waving: boolean; face: boolean }) {
  const s = SPEC[name]; const sk = darken(s.skin, 0.13); const sh = darken(s.shirt, 0.16);
  const [gx, gy] = gaze; const isH = s.style === "hijab";
  const headD = isH ? "M104 176C104 112 148 82 200 82S296 112 296 176C296 236 256 276 200 276S104 236 104 176Z" : HEAD;
  const eyes = [[160, 178], [240, 178]] as const;
  return (<g>
    <HairBack s={s} />
    {/* body and arms */}
    {!face && <g>
      <g transform="translate(120 296)"><g className="ch-armL"><path d={rr(-17, -8, 34, 70, 17)} fill={sh} /><path d={rr(-17, -8, 34, 62, 17)} fill={s.shirt} /><circle cx="0" cy="64" r="16" fill={s.skin} /></g></g>
      <g transform="translate(280 296)"><g className="ch-armR" style={{ transform: `rotate(${waving ? -138 : -6}deg)`, transition: "transform .5s cubic-bezier(.3,1.5,.5,1)", animation: waving ? "chWaveA .5s ease-in-out infinite alternate" : undefined }}><path d={rr(-17, -8, 34, 70, 17)} fill={sh} /><path d={rr(-17, -8, 34, 62, 17)} fill={s.shirt} /><circle cx="0" cy="64" r="16" fill={s.skin} /></g></g>
      <Two d={rr(120, 256, 160, 134, 54)} main={s.shirt} shade={sh} />
      <rect x="176" y="250" width="48" height="30" rx="16" fill={sk} />
    </g>}
    <g className="ch-head" style={{ transformOrigin: "200px 262px" }}>
      {!isH && <g fill={sk}><circle cx="92" cy="182" r="20" /><circle cx="308" cy="182" r="20" /></g>}
      <Two d={headD} main={s.skin} shade={sk} dy={12} />
      {s.beard && <path d="M98 190C98 266 146 292 200 292S302 266 302 190C288 236 250 250 200 250S112 236 98 190Z" fill={s.hair} />}
      {/* face */}
      <ellipse cx="124" cy="214" rx="17" ry="11" fill="#FF6F7A" opacity=".32" /><ellipse cx="276" cy="214" rx="17" ry="11" fill="#FF6F7A" opacity=".32" />
      <g style={{ transform: `translateY(${-brow}px)`, transition: "transform .25s" }} stroke={s.hair === "#C9CED6" ? "#8E949E" : s.hair} strokeWidth="8" strokeLinecap="round" fill="none"><path d="M132 136Q160 122 188 134" /><path d="M212 134Q240 122 268 136" /></g>
      <g style={{ transformBox: "fill-box", transformOrigin: "center", transform: blink ? "scaleY(.08)" : "none", transition: "transform .07s" }}>
        {eyes.map(([x, y], i) => (<g key={i}>
          <ellipse cx={x} cy={y} rx="27" ry="32" fill="#fff" />
          <g style={{ transform: `translate(${gx * 7}px, ${gy * 6}px)`, transition: "transform .28s cubic-bezier(.3,1.3,.5,1)" }}>
            <ellipse cx={x} cy={y + 3} rx="17" ry="22" fill={s.iris ?? INK} /><ellipse cx={x} cy={y + 4} rx="9.5" ry="13" fill="#140B07" />
            <circle cx={x + 6} cy={y - 7} r="7" fill="#fff" /><circle cx={x - 6} cy={y + 11} r="3.2" fill="#fff" opacity=".9" />
          </g>
        </g>))}
      </g>
      <path d="M194 202Q200 210 206 202" stroke={sk} strokeWidth="5" fill="none" strokeLinecap="round" />
      {open ? (<g><path d="M172 226Q200 232 228 226Q226 262 200 262Q174 262 172 226Z" fill={MOUTH} /><ellipse cx="200" cy="262" rx="15" ry="9" fill="#FF7A59" /><path d="M176 227Q200 233 224 227V234Q200 240 176 234Z" fill="#fff" /></g>)
        : (<path d="M176 230Q200 252 224 230" stroke={MOUTH} strokeWidth="7" fill="none" strokeLinecap="round" />)}
      <HairFront s={s} />
      {s.glasses && <g fill="rgba(255,255,255,.10)" stroke={s.hair === "#C9CED6" ? "#6B5B3A" : "#2B2118"} strokeWidth="6"><circle cx="160" cy="178" r="38" /><circle cx="240" cy="178" r="38" /><path d="M198 176H202" /><path d="M122 172L98 164M278 172L302 164" strokeLinecap="round" /></g>}
    </g>
    {!face && <g>
      <g className="ch-shoeL"><rect x="124" y="398" width="62" height="26" rx="13" fill="#2B2B2B" /><rect x="124" y="394" width="62" height="26" rx="13" fill="#fff" /><rect x="124" y="408" width="62" height="12" rx="6" fill="#E3E3E3" /></g>
      <g className="ch-shoeR"><rect x="214" y="398" width="62" height="26" rx="13" fill="#2B2B2B" /><rect x="214" y="394" width="62" height="26" rx="13" fill="#fff" /><rect x="214" y="408" width="62" height="12" rx="6" fill="#E3E3E3" /></g>
    </g>}
  </g>);
}

export function Char({ name, size = 96, still = false, label, motion, face = false }: { name: VecChar; size?: number; still?: boolean; label?: string; motion?: "bob" | "sway" | "hop"; face?: boolean }) {
  if (face) still = true;
  const root = useRef<SVGSVGElement>(null);
  const [blink, setBlink] = useState(false); const [hop, setHop] = useState(0);
  const [gaze, setGaze] = useState<[number, number]>([0, 0]); const [brow, setBrow] = useState(0); const [waving, setWaving] = useState(false); const [open, setOpen] = useState(false);
  const lastPtr = useRef(0);
  useEffect(() => {
    if (still) return;
    if (typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ts: ReturnType<typeof setTimeout>[] = [];
    const later = (f: () => void, ms: number) => { ts.push(setTimeout(f, ms)); };
    const blinkLoop = () => later(() => { setBlink(true); later(() => setBlink(false), 120); if (Math.random() < 0.25) later(() => { setBlink(true); later(() => setBlink(false), 110); }, 260); blinkLoop(); }, 2000 + Math.random() * 3000);
    const gazeLoop = () => later(() => { if (Date.now() - lastPtr.current > 3000) { setGaze([Math.random() * 1.8 - 0.9, Math.random() * 1 - 0.5]); setBrow(Math.random() < 0.4 ? 5 : 0); later(() => setBrow(0), 700); } gazeLoop(); }, 1400 + Math.random() * 2600);
    const waveLoop = () => later(() => { if (size >= 70) { setWaving(true); later(() => setWaving(false), 1900); } waveLoop(); }, 7000 + Math.random() * 6000);
    blinkLoop(); gazeLoop(); waveLoop();
    return () => ts.forEach(clearTimeout);
  }, [still, size]);
  useEffect(() => {
    if (still || size < 100) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = root.current?.getBoundingClientRect(); if (!r) return;
        const x = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / 220)), y = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height * 0.4)) / 220));
        lastPtr.current = Date.now(); setGaze([Math.round(x * 10) / 10, Math.round(y * 10) / 10]);
      });
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => { window.removeEventListener("pointermove", move); cancelAnimationFrame(raf); };
  }, [still, size]);
  const tap = () => { if (still) return; setHop((n) => n + 1); setOpen(true); setBrow(8); setTimeout(() => { setOpen(false); setBrow(0); }, 900); try { sfx.pop(); } catch { /* no sound */ } };
  const w = Math.round(size / 1.1);
  const bob = still ? "none" : motion === "hop" ? "chHop 1.5s ease-in-out infinite" : "chBob 2.8s ease-in-out infinite";
  return (<svg ref={root} viewBox={face ? "52 0 296 300" : "0 0 400 440"} width={face ? size : w} height={face ? Math.round(size * (300 / 296)) : size} role="img" aria-label={label ?? SPEC[name].name} onClick={tap} style={{ overflow: face ? "hidden" : "visible", cursor: still ? undefined : "pointer", touchAction: "manipulation", flexShrink: 0 }}>
    <style>{`.chb{transform-box:view-box;transform-origin:200px 420px}.ch-head{transform-box:view-box;animation:chSway 5s ease-in-out infinite}.ch-armL{transform-origin:0 0;animation:chArm 3.4s ease-in-out infinite}@keyframes chBob{0%,100%{transform:translateY(0) scale(1,1)}50%{transform:translateY(-8px) scale(.985,1.02)}}@keyframes chHop{0%,100%{transform:translateY(0)}40%{transform:translateY(-26px)}}@keyframes chSway{0%,100%{transform:rotate(-2.2deg)}50%{transform:rotate(2.2deg)}}@keyframes chArm{0%,100%{transform:rotate(4deg)}50%{transform:rotate(-4deg)}}@keyframes chWaveA{from{transform:rotate(-124deg)}to{transform:rotate(-156deg)}}@keyframes chTap{0%{transform:scale(1.1,.88)}30%{transform:translateY(-52px) scale(.95,1.08)}60%{transform:translateY(-14px)}80%{transform:scale(1.06,.94)}100%{transform:none}}${still ? ".ch-head,.ch-armL{animation:none}" : ""}@media (prefers-reduced-motion:reduce){.chb,.cht,.ch-head,.ch-armL{animation:none!important}}`}</style>
    {!face && <ellipse cx="200" cy="428" rx="96" ry="9" fill="#000" opacity=".09" />}
    <g key={hop} className="cht" style={{ transformBox: "view-box", transformOrigin: "200px 420px", animation: hop ? "chTap .7s cubic-bezier(.3,.8,.4,1)" : undefined }}>
      <g className="chb" style={{ animation: bob }}>
        <Person name={name} blink={blink} gaze={gaze} brow={brow} open={open} waving={waving} face={face} />
      </g>
    </g>
  </svg>);
}
