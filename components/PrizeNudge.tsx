"use client";
import { useEffect, useState } from "react";
import { Bee } from "@/components/Bee";

/**
 * A small mascot that points at the prizes row now and then. It never shows on the first visit, waits longer each time
 * (visit 2, then after 2, 4, 7, 7 and 14 days), shows at most 6 times a month, and stops for the month once the row is tapped.
 */
const GAP_DAYS = [0, 2, 4, 7, 7, 14];
type S = { m: string; n: number; last: number; visits: number; tapped: boolean };
const KEY = "xs-prize-nudge";
const monthKey = () => new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" }).slice(0, 7);
const read = (): S => { try { const s = JSON.parse(localStorage.getItem(KEY) ?? "null") as S | null; if (s && s.m === monthKey()) return s; } catch { /* fresh */ } return { m: monthKey(), n: 0, last: 0, visits: 0, tapped: false }; };
const write = (s: S) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* ignore */ } };

export function usePrizeNudge() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const s = read(); s.visits += 1;
    const due = !s.tapped && s.visits >= 2 && s.n < GAP_DAYS.length && Date.now() - s.last >= GAP_DAYS[s.n] * 86400000;
    if (due) { s.n += 1; s.last = Date.now(); write(s); const a = setTimeout(() => setShow(true), 1200), b = setTimeout(() => setShow(false), 8200); return () => { clearTimeout(a); clearTimeout(b); }; }
    write(s);
  }, []);
  const tapped = () => { const s = read(); s.tapped = true; write(s); setShow(false); };
  return { show, tapped };
}

export function PrizeNudgeBubble() {
  return (<span className="pn" aria-hidden><span className="pn-bubble">See the prizes</span><span className="pn-bee"><Bee pose="point" size={46} still /></span></span>);
}
