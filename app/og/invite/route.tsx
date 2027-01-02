import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import { readPublic } from "@/lib/assets";
import { invitePrices } from "@/lib/pay/plans";

const PHOTO = /^[0-9a-f-]{36}\/[0-9]{10,16}\.jpg$/;
const data = async (file: string, origin: string, type = "png") => {
  const f = await readPublic(file, origin).catch(() => null); if (!f) return "";
  const b = new Uint8Array(f); let bin = "";
  for (let i = 0; i < b.length; i += 8192) bin += String.fromCharCode(...b.subarray(i, i + 8192));
  return `data:image/${type};base64,${btoa(bin)}`;
};

/** The invite card: who is inviting (photo, character or initial), the running mascot, and the 20% off price. */
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams, origin = req.nextUrl.origin;
  const by = (q.get("by") ?? "").replace(/[^\p{L}\p{N} .'_-]/gu, "").slice(0, 22) || "A friend";
  const code = (q.get("c") ?? "").replace(/[^A-Za-z0-9_.-]/g, "").slice(0, 30);
  const av = (q.get("av") ?? "").split("|")[0];
  const photo = PHOTO.test(av) ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/avatars/${av}` : "";
  const pose = /^bee-[a-z]{2,12}$/.test(av) ? await data(`og-mascot/av/${av.slice(4)}.png`, origin) : "";
  const price = invitePrices();
  const load = (f: string) => readPublic(`og-mascot/${f}`, origin);
  const [bg, latin, ext] = await Promise.all([data("og-mascot/invite-bg2.jpg", origin, "jpeg"), load("latin.woff"), load("latin-ext.woff")]);
  return new ImageResponse((
    <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", color: "#17171C", background: "#FFFFFF", fontFamily: "Card" }}>
      {bg ? <img src={bg} width={1200} height={630} style={{ position: "absolute", left: 0, top: 0 }} /> : null}
      <div style={{ position: "absolute", left: 70, top: 58, display: "flex", alignItems: "center" }}>
        <div style={{ width: 120, height: 120, borderRadius: 60, border: "6px solid #FFC800", background: "#FFF3C2", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>{photo ? <img src={photo} width={108} height={108} style={{ objectFit: "cover" }} /> : pose ? <img src={pose} height={96} /> : <div style={{ display: "flex", fontSize: 60 }}>{by.slice(0, 1).toUpperCase()}</div>}</div>
        <div style={{ display: "flex", flexDirection: "column", marginLeft: 20 }}><div style={{ display: "flex", fontSize: by.length > 14 ? 34 : 44 }}>{by}</div><div style={{ display: "flex", fontSize: 28, color: "#77777F" }}>invites you to join</div></div>
      </div>
      <div style={{ position: "absolute", left: 70, top: 200, display: "flex", fontSize: 104, lineHeight: 1, letterSpacing: -3 }}>Xenia<div style={{ display: "flex", color: "#E5AE00", marginLeft: 26 }}>Sprint</div></div>
      <div style={{ position: "absolute", left: 70, top: 318, display: "flex", alignItems: "flex-end" }}>
        <div style={{ display: "flex", position: "relative", fontSize: 44, color: "#A4A4AE", marginBottom: 18 }}>{price.month}<div style={{ position: "absolute", left: -4, right: -4, top: 29, height: 6, borderRadius: 3, background: "#A4A4AE" }} /></div>
        <div style={{ display: "flex", fontSize: 116, marginLeft: 22 }}>{price.first}</div>
        <div style={{ display: "flex", fontSize: 32, color: "#77777F", marginLeft: 22, marginBottom: 22 }}>first month</div>
      </div>
      <div style={{ position: "absolute", left: 70, top: 488, display: "flex", alignItems: "center" }}>
        <div style={{ display: "flex", fontSize: 30, padding: "12px 26px", borderRadius: 999, background: "#17171C", color: "#FFC800" }}>20% OFF</div>
        {code ? <div style={{ display: "flex", marginLeft: 16, fontSize: code.length > 14 ? 24 : 34, padding: "8px 28px", borderRadius: 999, border: "4px solid #FFC800", background: "#FFFFFF" }}>my code: {code}</div> : null}
      </div>
    </div>
  ), { width: 1200, height: 630, fonts: [{ name: "Card", data: latin, weight: 900, style: "normal" }, { name: "CardExt", data: ext, weight: 900, style: "normal" }] });
}
