"use client";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { gate } from "@/lib/promptGate";

type Offer = { show: boolean; price?: number; normal?: number; days_left?: number; referred?: boolean };
const naira = (n: number) => "₦" + n.toLocaleString("en-NG");
const SKIP_AFTER = 4; // seconds before Skip appears

/** Gift picture on white: a box, a bow, coins and stars. */
function Gift() {
  return (
    <svg className="promo-gift" viewBox="0 0 240 220" width="100%" height="100%" role="img" aria-label="A gift box full of coins" style={{ maxHeight: 230 }}>
      <ellipse cx="120" cy="204" rx="78" ry="9" fill="#000" opacity=".08" />
      {[[34, 40, 7], [208, 60, 6], [186, 22, 5], [52, 96, 5], [214, 118, 4]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={["#FFC800", "#1CB0F6", "#FF4B4B", "#58CC02", "#CE82FF"][i]} />)}
      {[[70, 30], [172, 44], [28, 138]].map(([x, y], i) => <path key={i} d={`M${x} ${y - 9} L${x + 3} ${y - 3} L${x + 9} ${y} L${x + 3} ${y + 3} L${x} ${y + 9} L${x - 3} ${y + 3} L${x - 9} ${y} L${x - 3} ${y - 3}Z`} fill="#FFC800" />)}
      {/* coins spilling out */}
      <g>
        <ellipse cx="96" cy="88" rx="26" ry="9" fill="#E0A800" /><ellipse cx="96" cy="84" rx="26" ry="9" fill="#FFC800" /><ellipse cx="96" cy="84" rx="17" ry="5" fill="#FFE27A" />
        <ellipse cx="146" cy="82" rx="22" ry="8" fill="#E0A800" /><ellipse cx="146" cy="78" rx="22" ry="8" fill="#FFC800" /><ellipse cx="146" cy="78" rx="14" ry="4.5" fill="#FFE27A" />
        <ellipse cx="122" cy="72" rx="24" ry="8.5" fill="#E0A800" /><ellipse cx="122" cy="68" rx="24" ry="8.5" fill="#FFC800" /><ellipse cx="122" cy="68" rx="15" ry="5" fill="#FFE27A" />
      </g>
      {/* box */}
      <rect x="52" y="104" width="136" height="90" rx="12" fill="#FFC800" />
      <rect x="52" y="104" width="136" height="22" fill="#E0A800" opacity=".35" />
      <rect x="106" y="104" width="28" height="90" fill="#111" />
      <rect x="40" y="86" width="160" height="30" rx="10" fill="#FFD83D" />
      <rect x="106" y="86" width="28" height="30" fill="#111" />
      <rect x="40" y="108" width="160" height="8" rx="4" fill="#E0A800" opacity=".5" />
      {/* bow */}
      <path d="M120 86 C96 52 62 62 76 84 C86 96 112 92 120 86Z" fill="#111" />
      <path d="M120 86 C144 52 178 62 164 84 C154 96 128 92 120 86Z" fill="#111" />
      <circle cx="120" cy="86" r="9" fill="#333" />
    </svg>
  );
}

/** One-time bonus on opening the app, for learners still in the free period: pay the first month for less. */
export function PromoPopup() {
  const [offer, setOffer] = useState<Offer | null>(null);
  const [left, setLeft] = useState(SKIP_AFTER);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    let live = true; let stop = () => {};
    const t = setTimeout(async () => {
      if (document.documentElement.hasAttribute("data-play")) return; // no payments in the Play Store app
      const sb = supabaseBrowser();
      if (new URLSearchParams(location.search).get("promo") === "preview") { setOffer({ show: true, price: 800, normal: 1600, days_left: 3 }); return; } // owner preview: nothing is saved
      const { data } = await sb.rpc("promo_offer");
      const o = data as Offer | null;
      if (!live || !o?.show) return;
      // New learners meet the tour and the crew first: wait until nothing else covers the screen, then show the offer.
      const tryShow = () => {
        const g = gate.get();
        if (g.tour || g.party || g.push || document.querySelector('[aria-modal="true"]')) return false;
        setOffer(o); void sb.rpc("promo_mark_seen"); // it shows only this once
        return true;
      };
      if (tryShow()) return;
      const id = setInterval(() => { if (!live || tryShow()) clearInterval(id); }, 1500);
      stop = () => clearInterval(id);
    }, 2500);
    return () => { live = false; clearTimeout(t); stop(); };
  }, []);

  useEffect(() => {
    if (!offer) return;
    document.body.style.overflow = "hidden";
    const id = setInterval(() => setLeft((n) => Math.max(0, n - 1)), 1000);
    return () => { clearInterval(id); document.body.style.overflow = ""; };
  }, [offer]);

  if (!offer?.show || !offer.price || !offer.normal) return null;
  const pay = async () => {
    setBusy(true); setErr("");
    await supabaseBrowser().rpc("promo_mark_seen"); // the offer price only applies once it is recorded as seen
    const r = await fetch("/api/pay/plan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ plan: "bronze", auto: false }) }).catch(() => null);
    const j = r ? ((await r.json().catch(() => null)) as { url?: string; error?: string } | null) : null;
    if (j?.url) { location.href = j.url; return; }
    setBusy(false); setErr(j?.error ?? "Could not start the payment. Try again."); 
  };
  const days = offer.days_left ?? 0;
  return (
    <div className="promo-wrap" role="dialog" aria-modal="true" aria-label="Bonus offer">
      {left === 0
        ? <button type="button" className="promo-skip" onClick={() => setOffer(null)}>Skip</button>
        : <span className="promo-skip promo-wait" aria-live="polite">Skip in {left}</span>}
      <div className="promo-body">
        <div className="promo-art"><Gift /></div>
        <p className="promo-kicker">A bonus, only once</p>
        <h2 className="promo-title">Pay {naira(offer.price)} instead of {naira(offer.normal)}</h2>
        <p className="promo-sub">Your first month costs {naira(offer.price)} if you pay before your free period ends{days > 0 ? `, which is ${days} day${days === 1 ? "" : "s"} from now` : ""}. {offer.referred ? " This already includes your extra 20% off for joining with a friend's code." : ""} You will not see this offer again.</p>
        {err && <p className="promo-err" role="alert">{err}</p>}
      </div>
      <div className="promo-foot">
        <button type="button" className="promo-pay" disabled={busy} onClick={pay}>{busy ? "Opening payment…" : `Pay ${naira(offer.price)} now`}</button>
        <p className="promo-fine">Secure payment with Paystack. One month, no automatic renewal.</p>
      </div>
    </div>
  );
}
