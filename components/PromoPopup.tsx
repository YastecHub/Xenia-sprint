"use client";
import { markPaying } from "@/lib/payMark";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { gate } from "@/lib/promptGate";
import { Bee } from "@/components/Bee";
import { BITS } from "@/components/NewYear";

type Offer = { show: boolean; price?: number; normal?: number; days_left?: number; referred?: boolean; seen?: boolean; renew?: boolean };
const naira = (n: number) => "₦" + n.toLocaleString("en-NG");
const SKIP_AFTER = 4; // seconds before Skip appears

/** Our own Naira sign: the app font's N with two rounded bars, because the font's ₦ falls back to a sharp system one. */
const Naira = ({ n }: { n: number }) => <span className="whitespace-nowrap" aria-label={naira(n)}><span className="ngn" aria-hidden>N</span><span aria-hidden>{n.toLocaleString("en-NG")}</span></span>;

/** Gift picture on white: a box, a bow, coins and stars. */
function Gift({ opened = false }: { opened?: boolean }) {
  return (
    <svg className={`promo-gift ${opened ? "is-open" : ""}`} viewBox="0 0 240 220" width="100%" height="100%" role="img" aria-label="A gift box full of coins" style={{ maxHeight: 230 }}>
      <ellipse cx="120" cy="204" rx="78" ry="9" fill="#000" opacity=".08" />
      {[[34, 40, 7], [208, 60, 6], [186, 22, 5], [52, 96, 5], [214, 118, 4]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={["#FFC800", "#1CB0F6", "#FF4B4B", "#58CC02", "#CE82FF"][i]} />)}
      {[[70, 30], [172, 44], [28, 138]].map(([x, y], i) => <path key={i} d={`M${x} ${y - 9} L${x + 3} ${y - 3} L${x + 9} ${y} L${x + 3} ${y + 3} L${x} ${y + 9} L${x - 3} ${y + 3} L${x - 9} ${y} L${x - 3} ${y - 3}Z`} fill="#FFC800" />)}
      {/* coins spilling out */}
      <g className="promo-coins">
        <ellipse cx="96" cy="88" rx="26" ry="9" fill="#E0A800" /><ellipse cx="96" cy="84" rx="26" ry="9" fill="#FFC800" /><ellipse cx="96" cy="84" rx="17" ry="5" fill="#FFE27A" />
        <ellipse cx="146" cy="82" rx="22" ry="8" fill="#E0A800" /><ellipse cx="146" cy="78" rx="22" ry="8" fill="#FFC800" /><ellipse cx="146" cy="78" rx="14" ry="4.5" fill="#FFE27A" />
        <ellipse cx="122" cy="72" rx="24" ry="8.5" fill="#E0A800" /><ellipse cx="122" cy="68" rx="24" ry="8.5" fill="#FFC800" /><ellipse cx="122" cy="68" rx="15" ry="5" fill="#FFE27A" />
      </g>
      {/* box */}
      <rect x="52" y="104" width="136" height="90" rx="12" fill="#FFC800" />
      <rect x="52" y="104" width="136" height="22" fill="#E0A800" opacity=".35" />
      <rect x="106" y="104" width="28" height="90" fill="#111" />
      <g className="promo-lid">
      <rect x="40" y="86" width="160" height="30" rx="10" fill="#FFD83D" />
      <rect x="106" y="86" width="28" height="30" fill="#111" />
      <rect x="40" y="108" width="160" height="8" rx="4" fill="#E0A800" opacity=".5" />
      {/* bow */}
      <path d="M120 86 C96 52 62 62 76 84 C86 96 112 92 120 86Z" fill="#111" />
      <path d="M120 86 C144 52 178 62 164 84 C154 96 128 92 120 86Z" fill="#111" />
      <circle cx="120" cy="86" r="9" fill="#333" />
      </g>
    </svg>
  );
}

const POS = "xs-gift-pos";
const SHOWN = "xs-gift-open-2";
const CREW = ["bunny", "panda", "bear", "girl"];   // the new design opens by itself once per device
const QUIET = ["/lesson", "/lobby", "/cbt", "/match", "/germ-patrol", "/plans", "/quiz"];   // never on top of a quiz or the payment page

/** The offer for learners in their free period: opens by itself once, then a small gift stays on screen, shaking, until the free period ends or they pay. Drag it anywhere; tap it to open the offer. */
export function PromoPopup() {
  const path = usePathname();
  const [offer, setOffer] = useState<Offer | null>(null);
  const [open, setOpen] = useState(false);
  const [auto, setAuto] = useState(false);
  const [opened, setOpened] = useState(false);
  const [left, setLeft] = useState(SKIP_AFTER);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [drag, setDrag] = useState(false);
  const d = useRef<{ dx: number; dy: number; sx: number; sy: number; moved: boolean } | null>(null);

  useEffect(() => {
    let live = true; let stop = () => {};
    const t = setTimeout(async () => {
      if (document.documentElement.hasAttribute("data-play")) return; // no payments in the Play Store app
      const sb = supabaseBrowser();
      if (new URLSearchParams(location.search).get("promo") === "preview") { { const q = new URLSearchParams(location.search); const dl = q.get("days") === null ? 3 : Math.max(0, Math.min(3, Number(q.get("days")) || 0)); setOffer({ show: true, price: Number(q.get("price")) || 800, normal: Number(q.get("normal")) || 1600, days_left: dl, referred: q.get("referred") === "1", seen: true }); setAuto(false); setOpened(true); setOpen(true); return; } } // owner preview: nothing is saved
      const { data } = await sb.rpc("promo_offer");
      let o = data as Offer | null;
      if (!o?.show) {
        // Someone who has paid gets the same reminder in the last three days of their plan, unless a saved card renews it by itself.
        const { data: pl } = await sb.rpc("my_plan");
        const p = pl as { state?: string; days_left?: number; auto_renew?: boolean; card?: unknown; prices?: { bronze?: number } } | null;
        if (p?.state === "active" && typeof p.days_left === "number" && p.days_left <= 3 && !(p.auto_renew && p.card) && p.prices?.bronze) o = { show: true, price: p.prices.bronze, normal: p.prices.bronze, days_left: p.days_left, renew: true };
      }
      if (!live || !o?.show) return;
      setOffer(o);
      if (!o.renew) void sb.rpc("promo_mark_seen"); // the offer price holds from the moment it has been shown
      // In the last three days of the free trial the offer opens by itself once a day, showing the days left.
      const endDays = typeof o.days_left === "number" && o.days_left <= 3 ? Math.max(0, o.days_left) : null;
      const key = endDays !== null ? `${o.renew ? "xs-plan-end" : "xs-trial-end-ny2"}:${endDays}` : SHOWN;
      try { if (localStorage.getItem(key)) return; } catch { /* show it */ }
      // First time only: new learners meet the tour and the crew first, then the offer opens by itself.
      const tryShow = () => {
        const g = gate.get();
        // In the last three days nothing else holds it back, except a quiz page or another open pop-up.
        if (endDays !== null ? (QUIET.some((q) => location.pathname.startsWith(q)) || document.querySelector('[aria-modal="true"]')) : (g.tour || g.party || g.push || document.querySelector('[aria-modal="true"]'))) return false;
        if (endDays !== null) { setAuto(false); setOpened(true); } else { setAuto(true); setLeft(SKIP_AFTER); setOpened(false); }
        setOpen(true);
        try { localStorage.setItem(key, "1"); localStorage.setItem(SHOWN, "1"); } catch { /* ignore */ }
        return true;
      };
      if (tryShow()) return;
      const id = setInterval(() => { if (!live || tryShow()) clearInterval(id); }, 1500);
      stop = () => clearInterval(id);
    }, 2500);
    return () => { live = false; clearTimeout(t); stop(); };
  }, []);

  // A friend's code used while the gift is on screen changes the price: look again when the learner moves around or comes back to the app.
  useEffect(() => {
    if (!offer?.show || offer.renew || new URLSearchParams(location.search).get("promo") === "preview") return;
    let live = true;
    const look = async () => { const { data } = await supabaseBrowser().rpc("promo_offer"); const o = data as Offer | null; if (!live) return; if (!o?.show) { setOpen(false); setOffer(null); return; } if (o.price !== offer.price) setOffer((cur) => (cur ? { ...cur, ...o } : cur)); };
    void look();
    const onVis = () => { if (document.visibilityState === "visible") void look(); };
    document.addEventListener("visibilitychange", onVis);
    return () => { live = false; document.removeEventListener("visibilitychange", onVis); };
  }, [path, offer?.show, offer?.price]);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const id = auto ? setInterval(() => setLeft((n) => Math.max(0, n - 1)), 1000) : undefined;
    return () => { if (id) clearInterval(id); document.body.style.overflow = ""; };
  }, [open, auto]);

  useEffect(() => {
    try { const s = JSON.parse(localStorage.getItem(POS) ?? "null"); if (s && typeof s.x === "number") { setPos({ x: s.x, y: s.y }); return; } } catch { /* default */ }
    setPos({ x: window.innerWidth - 84, y: 150 });
  }, []);

  if (!offer?.show || !offer.price || !offer.normal) return null;
  const pay = async () => {
    setBusy(true); setErr("");
    await supabaseBrowser().rpc("promo_mark_seen");
    const r = await fetch("/api/pay/plan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ plan: "bronze", auto: false }) }).catch(() => null);
    const j = r ? ((await r.json().catch(() => null)) as { url?: string; error?: string } | null) : null;
    if (j?.url) { markPaying(); location.href = j.url; return; }
    setBusy(false); setErr(j?.error ?? "Could not start the payment. Try again.");
  };
  const clamp = (x: number, y: number) => ({ x: Math.min(window.innerWidth - 72, Math.max(4, x)), y: Math.min(window.innerHeight - 150, Math.max(60, y)) });
  const down = (e: React.PointerEvent) => { if (!pos) return; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); d.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y, sx: e.clientX, sy: e.clientY, moved: false }; };
  const move = (e: React.PointerEvent) => { const s = d.current; if (!s) return; if (!s.moved && Math.hypot(e.clientX - s.sx, e.clientY - s.sy) < 6) return; s.moved = true; setDrag(true); setPos(clamp(e.clientX - s.dx, e.clientY - s.dy)); };
  const up = () => { const s = d.current; d.current = null; setDrag(false); if (!s) return; if (s.moved) { try { localStorage.setItem(POS, JSON.stringify(pos)); } catch { /* ignore */ } } else { setAuto(false); setErr(""); setOpened(false); setOpen(true); } };
  const days = offer.days_left ?? 0;
  const quiet = QUIET.some((q) => path?.startsWith(q));
  const ending = opened && !offer.renew && days <= 3;   // the last three days of the free trial
  return (<>
    {!open && !quiet && pos && !offer.renew && (
      <button type="button" aria-label={`Bonus offer: pay ${naira(offer.price)} for your first month`} className={`promo-fab ${drag ? "drag" : ""}`} style={{ left: pos.x, top: pos.y }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <span className="promo-fab-art"><Gift /></span><span className="promo-fab-tag"><Naira n={offer.price} /></span>
      </button>)}
    {open && ending && (
    <div className="promo-wrap te" role="dialog" aria-modal="true" aria-label="Your free trial is ending">
      <div className="ny-rain" aria-hidden>{BITS.map((b, i) => (
        <i key={i} style={{ left: `${b.left}%`, width: b.bar ? b.size * 0.6 : b.size, height: b.bar ? b.size * 1.8 : b.size, background: b.colour, animationDelay: `${b.delay}s`, animationDuration: `${b.time}s` }} />))}</div>
      <button type="button" className="promo-skip" onClick={() => setOpen(false)}>Close</button>
      <div className="promo-body">
        {/* eslint-disable @next/next/no-img-element */}
        <div className="ny-crew" aria-hidden>
          {CREW.map((n, i) => <img key={n} className="ny-friend" style={i < 2 ? { left: `${i * 14}%` } : { right: `${(i - 2) * 14}%` }} src={`/mascot/cast/${n}.webp`} alt="" />)}
          <img className="ny-zen" src="/newyear/zen.webp" alt="" />
        </div>
        <h2 className="te-title">{days <= 0 ? "Your free trial ends today" : `Your free trial ends in ${days} day${days === 1 ? "" : "s"}`}</h2>
        <p className="te-price">{offer.normal > offer.price && <s><Naira n={offer.normal} /></s>}<b><Naira n={offer.price} /></b></p>
        <p className="te-sub">For your next month.</p>
        {err && <p className="promo-err" role="alert">{err}</p>}
      </div>
      <div className="promo-foot">
        <button type="button" className="promo-pay" disabled={busy} onClick={pay}>{busy ? "Opening payment…" : <>Pay <Naira n={offer.price} /> now</>}</button>
      </div>
    </div>)}
    {open && !ending && (
    <div className="promo-wrap" role="dialog" aria-modal="true" aria-label="Bonus offer">
      {auto && left > 0
        ? <span className="promo-skip promo-wait" aria-live="polite">Skip in {left}</span>
        : <button type="button" className="promo-skip" onClick={() => setOpen(false)}>{auto ? "Skip" : "Close"}</button>}
      <div className="promo-body">
        <div className={`promo-art ${opened ? "opened" : ""}`}>
          <Gift opened={opened} />
          <span className="promo-zen"><Bee pose="celebrate" size={128} /></span>
          {opened && <span className="promo-burst" aria-hidden>{Array.from({ length: 10 }).map((_, i) => <i key={i} style={{ ["--a" as string]: `${i * 36}deg`, ["--c" as string]: ["#FFC800", "#1CB0F6", "#FF4B4B", "#58CC02", "#CE82FF"][i % 5] }} />)}</span>}
        </div>
        {opened && days <= 3 && <h2 className="promo-title">{offer.renew ? (days <= 0 ? "Your plan ends today" : `${days} day${days === 1 ? "" : "s"} left on your plan`) : days <= 0 ? "Your free trial ends today" : `${days} day${days === 1 ? "" : "s"} left in your free trial`}</h2>}
        {!opened ? (<>
          <h2 className="promo-title">A gift for you</h2>
          <p className="promo-sub">Tap to open it</p>
        </>) : (<div className="promo-reveal">
          <p className="promo-price">{!offer.renew && <s><Naira n={offer.normal} /></s>}<b><Naira n={offer.price} /></b></p>
          {offer.referred && <p className="promo-chip">Friend&apos;s code applied</p>}
          <p className="promo-sub">{offer.renew ? "Renew now so you keep learning without a break. It adds a month after your current plan ends." : null}{!offer.renew && days <= 3 ? `Pay ${naira(offer.price)} now instead of ${naira(offer.normal)} next month. ` : ""}Your first month, if you pay before your free trial ends. It starts counting after the trial.</p>
          {err && <p className="promo-err" role="alert">{err}</p>}
        </div>)}
      </div>
      <div className="promo-foot">
        {!opened
          ? <button type="button" className="promo-pay" onClick={() => setOpened(true)}>Open it</button>
          : <><button type="button" className="promo-pay" disabled={busy} onClick={pay}>{busy ? "Opening payment…" : <>{offer.renew ? "Renew for" : "Pay"} <Naira n={offer.price} /> now</>}</button>
            <p className="promo-fine">One month. No automatic renewal.</p></>}
      </div>
    </div>)}
  </>);
}
