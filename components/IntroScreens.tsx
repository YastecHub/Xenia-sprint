"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Gem } from "@/components/Currency";
import { Icon, type IconName } from "@/components/Icons";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useGate } from "@/lib/promptGate";
import { Bee, type BeePose } from "@/components/Bee";
import { Char } from "@/components/Chars";
import { CHAR_LABEL, UNIQUE_CHARS } from "@/lib/charData";

const KEY = "xs-intro-5"; // change the number to show a new set to everyone again
const OLD = "xs-intro-4"; const OLD3 = "xs-intro-3"; const OLD2 = "xs-intro-2"; // saw the set before Zen: only Meet Zen
const OLD1 = "xs-intro-1"; // saw the very first set: Meet Zen and Studying pays
const STUDY: [IconName | "play", string, string, number][] = [["book", "--color-info", "Study a section 5 minutes", 3], ["play", "--color-bad", "Watch a video (80% or more)", 5], ["cards", "--color-ok", "Study a slide deck", 3], ["bolt", "--color-gold", "Finish a quiz", 5], ["target", "--color-ok", "Practice test (by accuracy, up to)", 5], ["cards", "--color-info", "10 flashcards", 1]];
const SHOP: [IconName, string, string, number][] = [["heart", "--color-bad", "Refill hearts", 10], ["bolt", "--color-gold", "Double XP", 20], ["fire", "--color-info", "Streak freeze", 15], ["cards", "--color-info", "Extra Match round", 5]];

function Art({ src }: { src: string }) {
  return <div className="mx-auto w-fit"><Bee pose={src as BeePose} size={150} /></div>;
}

/** Three announcements, shown once on this device when the app is opened. */
export function IntroScreens() {
  const [open, setOpen] = useState(false); const [page, setPage] = useState(0);
  const [seen, setSeen] = useState(0); const [earned, setEarned] = useState(0);
  const row = useRef<HTMLDivElement>(null); const g = useGate(); const tour = g.tour || g.party;   // waits for the tour and the celebration
  useEffect(() => {
    if (tour) return;
    const t = setTimeout(() => { try { if (!localStorage.getItem(KEY)) { setSeen(localStorage.getItem(OLD) || localStorage.getItem(OLD3) || localStorage.getItem(OLD2) ? 2 : localStorage.getItem(OLD1) ? 1 : 0); setOpen(true); } } catch { /* ignore */ } }, 900);
    return () => clearTimeout(t);
  }, [tour]);
  useEffect(() => {
    if (!open) return;
    const sb = supabaseBrowser();
    void sb.auth.getSession().then(({ data: { session } }) => {
      if (!session) return;
      void sb.from("xp_events").select("amount").eq("user_id", session.user.id).in("reason", ["section_done", "video_done", "slides_done"]).then(({ data }) => setEarned((data ?? []).reduce((t, r) => t + (r.amount as number), 0)));
    });
  }, [open]);
  if (!open || tour) return null;
  const count = 2 + (seen < 2 ? 1 : 0) + (seen < 1 ? 2 : 0);
  const close = () => { try { localStorage.setItem(KEY, "1"); } catch { /* ignore */ } setOpen(false); };
  const go = (i: number) => row.current?.scrollTo({ left: i * row.current.clientWidth, behavior: "smooth" });
  const slide = "w-full shrink-0 snap-center overflow-y-auto px-6 pb-4 text-center";
  const link = "inline-block py-2 text-sm font-black text-info";
  return (<div role="dialog" aria-modal="true" aria-label="What is new" className="fixed inset-0 z-[95] flex flex-col" style={{ background: "var(--color-paper)", color: "var(--color-ink)", paddingTop: "env(safe-area-inset-top, 0px)", paddingBottom: "env(safe-area-inset-bottom, 0px)" }}>
    <div className="flex justify-end p-3"><button type="button" aria-label="Close" onClick={close} className="grid size-10 place-items-center rounded-full bg-snow text-muted"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6L6 18" /></svg></button></div>
    <div ref={row} onScroll={(e) => setPage(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))} className="flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto" style={{ scrollbarWidth: "none" }}>
      <section className={slide}><div className="mx-auto max-w-sm space-y-3">
        <Art src="wave" />
        <h2 className="text-3xl font-black leading-tight">Meet Zen</h2>
        <p className="font-semibold text-muted">Zen is the Xenia Sprint bee and your study buddy. Zen cheers you on, celebrates your wins and keeps you company all the way to the exam.</p>
        <p className="text-sm font-semibold text-muted">Swipe to meet the rest of the crew.</p>
      </div></section>
      <section className={slide}><div className="mx-auto max-w-sm space-y-3">
        <h2 className="text-3xl font-black leading-tight">Meet the crew</h2>
        <p className="font-semibold text-muted">Twelve friends who study with you. They pop up on your map, cheer your right answers and cheer you up after a wrong one. Tap one to say hello.</p>
        <div className="grid grid-cols-3 gap-x-2 gap-y-3 pt-1">{UNIQUE_CHARS.map((n) => <div key={n} className="grid justify-items-center"><Char name={n} size={104} /><span className="mt-1 text-xs font-black text-muted">{CHAR_LABEL[n].replace(/ the .*/, "")}</span></div>)}</div>
      </div></section>
      {seen < 2 && <section className={slide}><div className="mx-auto max-w-sm space-y-3">
        <Art src="study" />
        <h2 className="text-3xl font-black leading-tight">Studying pays</h2>
        <p className="font-semibold text-muted">Every section, video and slide deck you finish earns XP.</p>
        <ul className="space-y-2 text-left">{STUDY.map(([icon, tone, name, xp]) => (<li key={name} className="flex items-center gap-3 rounded-2xl border-2 border-b-4 border-line px-4 py-3">
          <span style={{ color: `var(${tone})` }}>{icon === "play" ? <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M8 5l11 7-11 7z" /></svg> : <Icon name={icon} size={26} />}</span><span className="flex-1 font-black">{name}</span><span className="rounded-full bg-gold-soft px-3 py-1 font-black text-gold-deep">+{xp} XP</span></li>))}</ul>
        {earned > 0 && <p className="rounded-2xl border-2 border-line bg-gold-soft px-4 py-3 font-black">You already earned {earned} XP from your studying. It is in your total.</p>}
        <p className="text-sm font-semibold text-muted">Each one pays once. Up to 15 XP a day from notes, videos and slides. Studying also keeps your streak alive. Watch at least 80% of a video for it to count.</p>
        <Link href="/learn" onClick={close} className={link}>START STUDYING</Link>
      </div></section>}
      {seen < 1 && <>
      <section className={slide}><div className="mx-auto max-w-sm space-y-3">
        <Art src="pack" />
        <h2 className="text-3xl font-black leading-tight">The shop is open</h2>
        <p className="font-semibold text-muted">Spend the diamonds <span className="inline-block align-[-3px]"><Gem size={18} /></span> you earn on things that help you study.</p>
        <ul className="space-y-2 text-left">{SHOP.map(([icon, tone, name, cost]) => (<li key={name} className="flex items-center gap-3 rounded-2xl border-2 border-b-4 border-line px-4 py-3">
          <span style={{ color: `var(${tone})` }}><Icon name={icon} size={26} /></span><span className="flex-1 font-black">{name}</span><span className="inline-flex items-center gap-1 font-black"><Gem size={18} />{cost}</span></li>))}</ul>
        <Link href="/shop" onClick={close} className={link}>OPEN THE SHOP</Link>
      </div></section>
      <section className={slide}><div className="mx-auto max-w-sm space-y-3">
        <Art src="welcome" />
        <h2 className="text-3xl font-black leading-tight">Study with your friends</h2>
        <p className="font-semibold text-muted">Share your invite link and climb the leaderboard together.</p>
        <p data-noplay className="rounded-2xl border-2 border-line bg-gold-soft px-4 py-4 text-lg font-black">5 friends on a paid plan gets you a free month.</p>
        <Link href="/referrals" onClick={close} className={link}>INVITE FRIENDS</Link>
      </div></section>
      </>}
    </div>
    <div className="mx-auto w-full max-w-sm space-y-3 px-6 pb-5 pt-2">
      <div className="flex justify-center gap-2" aria-hidden>{Array.from({ length: count }, (_, i) => i).map((i) => <span key={i} className={`h-2.5 rounded-full transition-all ${i === page ? "w-7 bg-gold" : "w-2.5 bg-line"}`} />)}</div>
      <button type="button" className="btn btn-theme w-full" onClick={() => (page < count - 1 ? go(page + 1) : close())}>{page < count - 1 ? "NEXT" : "START LEARNING"}</button>
    </div></div>);
}
