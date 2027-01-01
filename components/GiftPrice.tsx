"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import { gate, useGate } from "@/lib/promptGate";
import { supabaseBrowser } from "@/lib/supabase/client";

const KEY = "xs-gift-800-q1";
const ENDS = Date.parse("2027-04-01T00:00:00+01:00");
const QUIET = ["/lesson", "/lobby", "/cbt", "/match", "/germ-patrol", "/quiz", "/shop/paid"];
const MONTHS = [["January", "2027-02-01"], ["February", "2027-03-01"], ["March", "2027-04-01"]];

/** The ₦800 price for January to March, shown once to learners who have not paid. Never in the Play Store app. /learn?gift=1 shows it again. */
export function GiftPrice() {
  const path = usePathname();
  const router = useRouter();
  const { tour, party } = useGate();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (open || tour || party || QUIET.some((p) => path?.startsWith(p))) return;
    const preview = new URLSearchParams(location.search).get("gift") === "1";
    try {
      if (document.documentElement.dataset.play || Date.now() >= ENDS) return;
      if (!preview && (localStorage.getItem(KEY) || sessionStorage.getItem("xs-popup"))) return;
    } catch { return; /* private window */ }
    let gone = false;
    void (async () => {
      const { data } = await supabaseBrowser().rpc("my_plan");
      const state = (data as { state?: string } | null)?.state;
      if (gone || (!preview && state !== "trial" && state !== "locked") || gate.get().party || gate.get().tour) return;
      setOpen(true);
    })();
    return () => { gone = true; };
  }, [path, tour, party, open]);

  useEffect(() => {
    if (!open) return;
    gate.set("party", true);
    try { localStorage.setItem(KEY, "1"); sessionStorage.setItem("xs-popup", "1"); } catch { /* private window */ }
    const prev = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; gate.set("party", false); };
  }, [open]);

  if (!open || typeof document === "undefined") return null;
  const months = MONTHS.filter(([, end]) => Date.now() < Date.parse(`${end}T00:00:00+01:00`));
  const close = () => { setOpen(false); if (location.search.includes("gift")) history.replaceState(null, "", location.pathname); };
  return createPortal(
    <div className="ny" data-noplay role="dialog" aria-modal="true" aria-label="A lower price for you">
      <div className="ny-body gf-body">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="ny-mark" src="/brand/wordmark.png" alt="xenia sprint" />
        <span className="gf-tag">A gift for you</span>
        <h2>A lower price for your next {months.length === 1 ? "month" : `${months.length} months`}</h2>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="gf-art" src="/mascot/celebrate.webp" alt="Zen celebrating" />
        <strong className="gf-price">₦800<small> / month</small></strong>
        <span className="gf-was">instead of <s>₦1,600</s></span>
        <ul className="gf-months">{months.map(([m]) => <li key={m}>{m}<em>₦800</em></li>)}</ul>
        <button type="button" className="btn btn-gold ny-go" onClick={() => { close(); router.push("/plans"); }}>Pay ₦800</button>
        <button type="button" className="sp-link" onClick={close}>Maybe later</button>
      </div>
    </div>, document.body);
}
