"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import { gate, useGate } from "@/lib/promptGate";
import { BITS } from "@/components/NewYear";

const KEY = "xs-sprint-2027-01";
const ART = "/sprint/zen-run.webp";
const ENDS = Date.parse("2027-02-01T00:00:00+01:00");
const QUIET = ["/lesson", "/lobby", "/cbt", "/match", "/germ-patrol", "/plans", "/quiz"];
const TOP = [
  { place: 1, cash: "₦10,000", days: "30 days free", extra: "500 XP · 35 coins · 15 gems" },
  { place: 2, cash: "₦7,000", days: "20 days free", extra: "350 XP · 20 coins · 7 gems" },
  { place: 3, cash: "₦5,000", days: "15 days free", extra: "250 XP · 15 coins · 3 gems" },
];
const MORE = ["Sharpshooter", "Marathoner", "Explorer", "Top Referrer", "Speedster", "3 Subject Champions"];

/** January's race: opens once per device, and whenever /learn?sprint=1 is opened (the notification links there). */
export function Sprint() {
  const path = usePathname();
  const router = useRouter();
  const { tour, party } = useGate();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (open || tour || party || QUIET.some((p) => path?.startsWith(p))) return;
    const asked = new URLSearchParams(location.search).get("sprint") === "1";
    try {
      if (!asked && (localStorage.getItem(KEY) || !localStorage.getItem("xs-newyear-2027-c") || Date.now() >= ENDS)) return;
    } catch { return; /* private window */ }
    const img = new Image();
    img.src = ART;
    let gone = false;
    img.decode().then(() => { if (!gone && !gate.get().party && !gate.get().tour) setOpen(true); }).catch(() => { /* next visit */ });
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
  const close = (to?: string) => {
    setOpen(false);
    if (to) router.push(to);
    else if (location.search.includes("sprint")) history.replaceState(null, "", location.pathname);
  };
  return createPortal(
    <div className="ny" role="dialog" aria-modal="true" aria-label="The sprint is on">
      <div className="ny-rain" aria-hidden>{BITS.map((b, i) => (
        <i key={i} style={{ left: `${b.left}%`, width: b.bar ? b.size * 0.6 : b.size, height: b.bar ? b.size * 1.8 : b.size, background: b.colour, animationDelay: `${b.delay}s`, animationDuration: `${b.time}s` }} />))}</div>
      <div className="ny-body sp-body">
        {/* eslint-disable @next/next/no-img-element */}
        <img className="ny-mark" src="/brand/wordmark.png" alt="xenia sprint" />
        <h2>The sprint is on!</h2>
        <img className="sp-art" src={ART} alt="Zen and friends racing" />
        <p>Start now. Winners are named at the end of January.</p>
        <ol className="sp-top">{TOP.map((t) => (
          <li key={t.place}>
            <b className={`sp-medal sp-${t.place}`}>{t.place}</b>
            <span className="sp-win"><strong data-noplay>{t.cash}</strong><small>{t.extra}</small></span>
            <em>{t.days}</em>
          </li>))}</ol>
        <div className="sp-more">
          <h3>8 more awards</h3>
          <em>2 extra weeks free for each winner</em>
          <b>Plus XP, coins, gems and your name on the Winners page</b>
          <p>{MORE.join(" · ")}</p>
        </div>
        <p className="sp-rule">To qualify: study every day this month<span data-noplay> and be on a paid plan</span>.</p>
        <button type="button" className="btn btn-gold ny-go" onClick={() => close()}>Start sprinting</button>
        <button type="button" className="sp-link" onClick={() => close("/prizes")}>See all prizes and rules</button>
      </div>
    </div>, document.body);
}
