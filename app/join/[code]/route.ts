import { NextResponse, type NextRequest } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

/** Class invite link. Signed-in people are asked to join; new people sign up first and are put in the class as they finish. */
export async function GET(req: NextRequest, ctx: { params: Promise<{ code: string }> }) {
  let raw = (await ctx.params).code; try { raw = decodeURIComponent(raw); } catch { /* keep as typed */ }
  const code = /^[A-Za-z0-9_.!@#$%&*+=-]{4,20}$/.test(raw) ? raw.toUpperCase() : "";
  const sb = await supabaseServer();
  const { data } = await sb.auth.getClaims();
  const res = NextResponse.redirect(new URL(data?.claims?.sub ? `/compete/class${code ? `?join=${encodeURIComponent(code)}` : ""}` : "/signup", req.url));
  if (code) res.cookies.set("xs-class", code, { path: "/", maxAge: 60 * 60 * 24 * 7, sameSite: "lax", httpOnly: false });
  return res;
}
