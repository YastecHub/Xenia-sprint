import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { readPublic } from "@/lib/assets";

export type ClassPeek = { name: string; avatar: string | null; school: string | null; members: number };
// One look per class: the colours and the mascots are picked from the class name, so a class always gets the same card.
const THEMES = [["#FFD229", "#FFB300", "#17171C"], ["#6A3DE0", "#4521A8", "#FFFFFF"], ["#1CB0F6", "#0B6FC7", "#FFFFFF"], ["#17A673", "#0B6B4B", "#FFFFFF"],
  ["#FF6B4A", "#D6336C", "#FFFFFF"], ["#17171C", "#34344A", "#FFFFFF"], ["#FF8FC2", "#D6409F", "#FFFFFF"], ["#FF9F1C", "#E8590C", "#FFFFFF"]];
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

async function art(file: string, origin: string) {
  const f = await readPublic(file, origin).catch(() => null); if (!f) return "";
  const b = new Uint8Array(f); let bin = ""; for (let i = 0; i < b.length; i += 8192) bin += String.fromCharCode(...b.subarray(i, i + 8192));
  return `data:image/png;base64,${btoa(bin)}`;
}

/** The class invite picture: the class logo (or its own mascot), name, size and code. */
export async function GET(req: NextRequest) {
  const origin = req.nextUrl.origin;
  const code = (req.nextUrl.searchParams.get("c") ?? "").toUpperCase().slice(0, 20);
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
  const { data } = code ? await sb.rpc("class_peek", { p_code: code }) : { data: null };
  const c = (data ?? null) as ClassPeek | null;
  if (!c) return new Response("Not found", { status: 404 });
  const h = hash(c.name), [a, b, ink] = THEMES[h % THEMES.length];
  const logo = c.avatar?.startsWith("data:image/jpeg") || c.avatar?.startsWith("data:image/png") ? c.avatar : "";
  const [left, right, hero, latin, ext] = await Promise.all([art(`og-mascot/class/${h % 10}.png`, origin), art(`og-mascot/class/${(h + 3) % 10}.png`, origin),
    logo ? "" : art(`og-mascot/class/${(h + 7) % 10}.png`, origin), readPublic("og-mascot/latin.woff", origin), readPublic("og-mascot/latin-ext.woff", origin)]);
  const name = c.name.replace(/[\p{Extended_Pictographic}\uFE0F]/gu, "").replace(/\s+/g, " ").trim().slice(0, 42);
  return new ImageResponse((
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", position: "relative", overflow: "hidden", background: `linear-gradient(135deg, ${a}, ${b})`, color: ink, fontFamily: "Card" }}>
      {Array.from({ length: 34 }, (_, i) => <div key={i} style={{ position: "absolute", left: (h + i * 367) % 1190, top: (h + i * 211) % 610, width: i % 3 ? 12 : 22, height: i % 3 ? 24 : 12, borderRadius: 6, background: ["#FFFFFF", "#FFC800", "#58CC02", "#1CB0F6", "#FF4B91"][i % 5], opacity: 0.55, transform: `rotate(${(i * 47) % 360}deg)` }} />)}
      {left ? <img src={left} height={330} style={{ position: "absolute", left: 14, bottom: -34, transform: "rotate(8deg)" }} /> : null}
      {right ? <img src={right} height={330} style={{ position: "absolute", right: 14, bottom: -34, transform: "rotate(-8deg)" }} /> : null}
      <div style={{ display: "flex", marginTop: 30, width: 230, height: 230, borderRadius: 115, background: "#FFFFFF", border: "10px solid #FFFFFF", boxShadow: "0 14px 0 rgba(0,0,0,.18)", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
        {logo ? <img src={logo} width={210} height={210} style={{ borderRadius: 105, objectFit: "cover" }} /> : <img src={hero} height={196} />}
      </div>
      <div style={{ display: "flex", marginTop: 22, fontSize: 30, letterSpacing: 5, opacity: 0.85 }}>JOIN OUR CLASS</div>
      <div style={{ display: "flex", justifyContent: "center", textAlign: "center", maxWidth: 760, marginTop: 2, fontSize: name.length > 26 ? 46 : name.length > 16 ? 58 : 74, lineHeight: 1.08 }}>{name}</div>
      <div style={{ display: "flex", justifyContent: "center", textAlign: "center", maxWidth: 700, marginTop: 6, fontSize: 24, opacity: 0.85 }}>{`${c.school ? `${c.school.slice(0, 46)} · ` : ""}${c.members} ${c.members === 1 ? "member" : "members"}`}</div>
      <div style={{ position: "absolute", bottom: 34, display: "flex", alignItems: "center", padding: "12px 34px", borderRadius: 999, background: "#FFFFFF", color: "#17171C", boxShadow: "0 8px 0 rgba(0,0,0,.18)" }}>
        <div style={{ display: "flex", fontSize: 24, color: "#77777F", marginRight: 16 }}>CLASS CODE</div><div style={{ display: "flex", fontSize: code.length > 12 ? 36 : 48, letterSpacing: 4 }}>{code}</div>
      </div>
      <div style={{ position: "absolute", left: 34, top: 26, display: "flex", fontSize: 34 }}>Xenia Sprint</div>
    </div>
  ), { width: 1200, height: 630, fonts: [{ name: "Card", data: latin, weight: 900, style: "normal" }, { name: "CardExt", data: ext, weight: 900, style: "normal" }], headers: { "cache-control": "public, max-age=300" } });
}
