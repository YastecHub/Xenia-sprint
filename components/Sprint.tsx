"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import { gate, useGate } from "@/lib/promptGate";
import { BITS } from "@/components/NewYear";

const KEY = "xs-sprint-2027-01";
const ART = "/sprint/race.webp";
const ENDS = Date.parse("2027-02-01T00:00:00+01:00");
const QUIET = ["/lesson", "/lobby", "/cbt", "/match", "/germ-patrol", "/plans", "/quiz"];
const TOP = [
  { place: 2, cash: "₦7,000", xp: "+350 XP", days: "" },
  { place: 1, cash: "₦10,000", xp: "+500 XP", days: "30 days free" },
  { place: 3, cash: "₦5,000", xp: "+250 XP", days: "" },
];
const MORE: [string, string][] = [["Sharpshooter", "200 XP · 3 gems"], ["Marathoner", "150 XP · 2 gems"], ["Explorer", "150 XP · 2 gems"], ["Top Referrer", "150 XP · 3 gems"], ["Speedster", "100 XP · 2 gems"], ["3 Subject Champions", "100 XP · 2 gems each"]];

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
        <div className="sp-top">{TOP.map((t) => (
          <div key={t.place} className={`sp-p sp-${t.place}`}>
            <b>{t.place === 1 ? "1st" : t.place === 2 ? "2nd" : "3rd"}</b>
            <strong data-noplay>{t.cash}</strong>
            <span>{t.xp}</span>
            {t.days && <span>{t.days}</span>}
          </div>))}</div>
        <h3 className="sp-h">8 more awards, each with 3 free days</h3>
        <ul className="sp-more">{MORE.map(([name, prize]) => <li key={name}>{name}<em>{prize}</em></li>)}</ul>
        <p className="sp-rule">To qualify: study every day this month<span data-noplay> and be on a paid plan</span>.</p>
        <button type="button" className="btn btn-gold ny-go" onClick={() => close()}>Start sprinting</button>
        <button type="button" className="sp-link" onClick={() => close("/prizes")}>See all prizes and rules</button>
      </div>
    </div>, document.body);
}
