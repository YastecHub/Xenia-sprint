import Link from "next/link";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";

export default async function Landing() {
  const sb = await supabaseServer();
  const { data } = await sb.auth.getClaims();
  if (data?.claims) redirect("/learn");
  return (
    <main id="main" className="lp lp-one">
      <div className="lp-one-mid">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/splash/crew.webp" alt="" className="lp-one-crew" />
        <h1 className="lp-one-h1">Xenia <span className="text-gold-dark">Sprint</span></h1>
        <p className="lp-one-sub">Short lessons, quizzes and mock exams for your own level.</p>
        <div className="lp-one-cta">
          <Link href="/signup" className="btn btn-gold !min-h-14 !text-base">Create account</Link>
          <Link href="/login" className="btn !min-h-14 !text-base">I already have an account</Link>
        </div>
      </div>
      <footer className="lp-one-foot">
        <Link href="/help">Help</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link>
      </footer>
    </main>);
}
