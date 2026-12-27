"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Gem } from "@/components/Currency";
import { Icon, type IconName } from "@/components/Icons";
import { Medal } from "@/components/LeagueBoard";
import { useGate } from "@/lib/promptGate";

const KEY = "xs-intro-1"; // change the number to show a new set to everyone again
const SHOP: [IconName, string, string, number][] = [["heart", "--color-bad", "Refill hearts", 10], ["bolt", "--color-gold", "Double XP", 20], ["fire", "--color-info", "Streak freeze", 15], ["cards", "--color-info", "Extra Match round", 5]];
const PRIZES = [{ rank: 2, cash: "₦7,000", h: 64 }, { rank: 1, cash: "₦10,000", h: 96 }, { rank: 3, cash: "₦5,000", h: 44 }];

function Art({ src }: { src: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/mascot/${src}.webp`} alt="" className="mx-auto h-36 w-auto object-contain" />;
}

/** Three announcements, shown once on this device when the app is opened. */
export function IntroScreens() {
  const [open, setOpen] = useState(false); const [page, setPage] = useState(0);
  const row = useRef<HTMLDivElement>(null); const g = useGate(); const tour = g.tour || g.party;   // waits for the tour and the celebration
  useEffect(() => {
    if (tour) return;
    const t = setTimeout(() => { try { if (!localStorage.getItem(KEY)) setOpen(true); } catch { /* ignore */ } }, 900);
    return () => clearTimeout(t);
  }, [tour]);
  if (!open || tour) return null;
  const close = () => { try { localStorage.setItem(KEY, "1"); } catch { /* ignore */ } setOpen(false); };
  const go = (i: number) => row.current?.scrollTo({ left: i * row.current.clientWidth, behavior: "smooth" });
  const slide = "w-full shrink-0 snap-center overflow-y-auto px-6 pb-4 text-center";
  const link = "inline-block py-2 text-sm font-black text-info";
  return (<div role="dialog" aria-modal="true" aria-label="What is new" className="fixed inset-0 z-[95] flex flex-col" style={{ background: "var(--color-paper)", color: "var(--color-ink)", paddingTop: "env(safe-area-inset-top, 0px)", paddingBottom: "env(safe-area-inset-bottom, 0px)" }}>
    <div className="flex justify-end p-3"><button type="button" aria-label="Close" onClick={close} className="grid size-10 place-items-center rounded-full bg-snow text-muted"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6L6 18" /></svg></button></div>
    <div ref={row} onScroll={(e) => setPage(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))} className="flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto" style={{ scrollbarWidth: "none" }}>
      <section className={slide}><div className="mx-auto max-w-sm space-y-3">
        <Art src="pack" />
        <h2 className="text-3xl font-black leading-tight">The shop is open</h2>
        <p className="font-semibold text-muted">Spend the diamonds <span className="inline-block align-[-3px]"><Gem size={18} /></span> you earn on things that help you study.</p>
        <ul className="space-y-2 text-left">{SHOP.map(([icon, tone, name, cost]) => (<li key={name} className="flex items-center gap-3 rounded-2xl border-2 border-b-4 border-line px-4 py-3">
          <span style={{ color: `var(${tone})` }}><Icon name={icon} size={26} /></span><span className="flex-1 font-black">{name}</span><span className="inline-flex items-center gap-1 font-black"><Gem size={18} />{cost}</span></li>))}</ul>
        <Link href="/shop" onClick={close} className={link}>OPEN THE SHOP</Link>
      </div></section>
      <section className={slide}><div className="mx-auto max-w-sm space-y-3">
        <Art src="celebrate" />
        <h2 className="text-3xl font-black leading-tight"><span data-noplay>Monthly cash prizes</span><span data-playonly>Monthly prizes</span></h2>
        <p className="font-semibold text-muted">Top 3 prizes and 8 awards every month, starting January 2027.</p>
        <ol data-noplay className="grid grid-cols-3 items-end gap-2 pt-1">{PRIZES.map((p) => (<li key={p.rank} className="grid justify-items-center gap-1">
          <Medal rank={p.rank} /><span className="text-xl font-black">{p.cash}</span><span className="w-full rounded-t-2xl bg-gold-soft" style={{ height: p.h, borderTop: "5px solid var(--color-gold)" }} /></li>))}</ol>
        <p data-noplay className="rounded-2xl border-2 border-line px-4 py-3 font-black">The prize money will keep increasing.</p>
        <p className="text-sm font-semibold text-muted">Study every day of the month to qualify.<span data-noplay> A paid plan is needed.</span></p>
        <Link href="/prizes" onClick={close} className={link}>SEE THE RULES</Link>
      </div></section>
      <section className={slide}><div className="mx-auto max-w-sm space-y-3">
        <Art src="welcome" />
        <h2 className="text-3xl font-black leading-tight">Study with your friends</h2>
        <p className="font-semibold text-muted">Share your invite link and climb the leaderboard together.</p>
        <p data-noplay className="rounded-2xl border-2 border-line bg-gold-soft px-4 py-4 text-lg font-black">5 friends on a paid plan gets you a free month.</p>
        <Link href="/referrals" onClick={close} className={link}>INVITE FRIENDS</Link>
      </div></section>
    </div>
    <div className="mx-auto w-full max-w-sm space-y-3 px-6 pb-5 pt-2">
      <div className="flex justify-center gap-2" aria-hidden>{[0, 1, 2].map((i) => <span key={i} className={`h-2.5 rounded-full transition-all ${i === page ? "w-7 bg-gold" : "w-2.5 bg-line"}`} />)}</div>
      <button type="button" className="btn btn-theme w-full" onClick={() => (page < 2 ? go(page + 1) : close())}>{page < 2 ? "NEXT" : "START LEARNING"}</button>
    </div></div>);
}
