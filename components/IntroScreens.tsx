"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon, type IconName } from "@/components/Icons";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useGate } from "@/lib/promptGate";
import { CrewFigure } from "@/components/CrewStage";
import { Wordmark } from "@/components/Brand";
import { CREW, MOODS } from "@/lib/crew";
import { speakCrew, stopCrew } from "@/lib/crewVoice";

const KEY = "xs-intro-6"; // change the number to show a new set to everyone again
const SKIP_AFTER = 5;     // the skip button appears once this many of the crew have been met
const STUDY: [IconName | "play", string, string, number][] = [["book", "--color-info", "Study a section 5 minutes", 3], ["play", "--color-bad", "Watch a video (80% or more)", 5], ["cards", "--color-ok", "Study a slide deck", 3], ["bolt", "--color-gold", "Finish a quiz", 5], ["target", "--color-ok", "Practice test (by accuracy, up to)", 5], ["cards", "--color-info", "10 flashcards", 1]];

/** Opening tour: everyone meets the whole crew, one by one, with their own voice and the music. Skip appears after five. */
export function IntroScreens() {
  const [open, setOpen] = useState(false); const [step, setStep] = useState(0); const [best, setBest] = useState(0); const [moodI, setMoodI] = useState(0);
  const [earned, setEarned] = useState(0);
  const music = useRef<HTMLAudioElement | null>(null);
  const g = useGate(); const tour = g.tour || g.party;   // waits for the tour and the celebration
  useEffect(() => {
    if (tour) return;
    const t = setTimeout(() => { try { if (!localStorage.getItem(KEY)) setOpen(true); } catch { /* ignore */ } }, 900);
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
  const total = CREW.length;                 // steps 1..total are the characters, step total + 1 is "Studying pays"
  const who = step >= 1 && step <= total ? CREW[step - 1] : null;
  useEffect(() => { setMoodI(0); }, [step]);
  useEffect(() => { if (!who) return; const t = setInterval(() => setMoodI((x) => x + 1), 2600); return () => clearInterval(t); }, [who]);
  useEffect(() => { return () => { music.current?.pause(); stopCrew(); }; }, []);
  if (!open || tour) return null;
  const close = () => { try { localStorage.setItem(KEY, "1"); } catch { /* ignore */ } music.current?.pause(); stopCrew(); setOpen(false); };
  const duck = (low: boolean) => { if (music.current) music.current.volume = low ? 0.12 : 0.32; };
  const say = (id: string) => { duck(true); speakCrew(id, { force: true, onEnd: () => duck(false) }); };
  const go = (n: number) => { setStep(n); setBest((x) => Math.max(x, n)); const c = n >= 1 && n <= total ? CREW[n - 1] : null; if (c) say(c.id); else { stopCrew(); duck(false); } };
  const start = () => {
    try { const m = new Audio("/meet/music.mp3"); m.loop = true; m.volume = 0.32; music.current = m; void m.play().catch(() => {}); } catch { /* sound is optional */ }
    go(1);
  };
  const met = Math.min(Math.max(best, step, 0), total);
  const canSkip = met >= SKIP_AFTER;
  const mood = who ? MOODS[who.plan[moodI % who.plan.length]] : MOODS.happy;
  const last = step > total;
  return (<div role="dialog" aria-modal="true" aria-label="Meet the crew" className="fixed inset-0 z-[95] flex flex-col" style={{ background: "var(--color-paper)", color: "var(--color-ink)", paddingTop: "env(safe-area-inset-top, 0px)", paddingBottom: "env(safe-area-inset-bottom, 0px)" }}>
    <div className="flex items-center justify-between gap-3 px-4 pt-3">
      <Wordmark height={26} />
      {canSkip && !last ? <button type="button" onClick={close} className="rounded-full bg-snow px-4 py-2 text-sm font-black text-muted">Skip</button> : <span className="h-9" />}
    </div>
    {step > 0 && !last && <div className="mx-auto mt-3 w-full max-w-sm px-6" aria-label={`Met ${met} of ${total}`}>
      <div className="h-2.5 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-gold transition-all duration-500" style={{ width: `${(met / total) * 100}%` }} /></div>
      <div className="mt-1 text-center text-xs font-black text-muted">{met} of {total} met</div>
    </div>}
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto px-6 py-3 text-center">
      {step === 0 && <div className="mx-auto max-w-sm space-y-4">
        <CrewFigure id="zen" mood={MOODS.happy} size={260} zenPose="wave" />
        <h2 className="text-3xl font-black leading-tight">Meet Zen and the crew</h2>
        <p className="font-semibold text-muted">Thirteen study buddies, each with their own voice. They cheer your right answers, point you to the next lesson and keep you company all the way to the exam.</p>
        <p className="text-sm font-black text-muted">Turn your sound on for this one.</p>
      </div>}
      {who && <div className="mx-auto w-full max-w-sm space-y-3" key={who.id}>
        <button type="button" onClick={() => say(who.id)} aria-label={`Hear ${who.name}`} className="block w-full"><CrewFigure id={who.id} mood={mood} size={290} zenPose={who.id === "zen" ? "wave" : undefined} /></button>
        <div><h2 className="text-3xl font-black leading-tight">{who.name}</h2><div className="mt-1 text-xs font-black uppercase tracking-widest text-gold-deep">{mood.label}</div></div>
        <p className="rounded-2xl border-2 border-b-4 border-line bg-snow px-4 py-3 font-black">{who.line}</p>
        <p className="text-xs font-semibold text-muted">Tap to hear them again.</p>
      </div>}
      {last && <div className="mx-auto w-full max-w-sm space-y-3">
        <CrewFigure id="zen" mood={MOODS.victory} size={170} zenPose="celebrate" />
        <h2 className="text-3xl font-black leading-tight">You met the whole crew</h2>
        <p className="font-semibold text-muted">Now the best part: studying pays. Every section, video and slide deck you finish earns XP.</p>
        <ul className="space-y-2 text-left">{STUDY.map(([icon, tone, name, xp]) => (<li key={name} className="flex items-center gap-3 rounded-2xl border-2 border-b-4 border-line px-4 py-3">
          <span style={{ color: `var(${tone})` }}>{icon === "play" ? <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M8 5l11 7-11 7z" /></svg> : <Icon name={icon} size={26} />}</span><span className="flex-1 font-black">{name}</span><span className="rounded-full bg-gold-soft px-3 py-1 font-black text-gold-deep">+{xp} XP</span></li>))}</ul>
        {earned > 0 && <p className="rounded-2xl border-2 border-line bg-gold-soft px-4 py-3 font-black">You already earned {earned} XP from your studying. It is in your total.</p>}
        <p className="text-sm font-semibold text-muted">Each one pays once. Up to 15 XP a day from notes, videos and slides. Studying also keeps your streak alive. Watch at least 80% of a video for it to count.</p>
        <Link href="/learn" onClick={close} className="inline-block py-1 text-sm font-black text-info">START STUDYING</Link>
      </div>}
    </div>
    <div className="mx-auto w-full max-w-sm px-6 pb-5 pt-2">
      {step === 0 ? <button type="button" className="btn btn-theme w-full" onClick={start}>MEET THE CREW</button>
        : last ? <button type="button" className="btn btn-theme w-full" onClick={close}>START LEARNING</button>
        : <button type="button" className="btn btn-theme w-full" onClick={() => go(step + 1)}>{step < total ? "NEXT" : "FINISH"}</button>}
      {step > 1 && <button type="button" onClick={() => go(step - 1)} className="mt-2 w-full py-2 text-sm font-black text-muted">{last ? "BACK TO THE CREW" : "BACK"}</button>}
    </div>
  </div>);
}
