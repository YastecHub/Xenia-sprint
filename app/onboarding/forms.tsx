"use client";
import { startTransition, useActionState, useEffect, useState } from "react";
import { finishOnboarding, saveOnboardName } from "./actions";
import { STUDY_COURSES } from "@/lib/studyCourses";
import { signOut } from "@/app/(auth)/actions";
import { Notice } from "@/components/ui";
import { Icon } from "@/components/Icons";
import { Bee, type BeePose } from "@/components/Bee";
import { SchoolPicker, schoolValue } from "@/components/SchoolPicker";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

type C = { id: string; title: string; description: string; color: string };

/** One question per screen, like a short chat. The form is submitted on the last screen. */
export function OnboardingForms({ courses, needPhone, initialName = "", uid = "", tracks = [], track = "mbbs" }: { hasCohort?: boolean; courses: C[]; needPhone?: boolean; initialName?: string; uid?: string; tracks?: { id: string; title: string }[]; track?: string }) {
  const router = useRouter();
  const [level, setLevel] = useState(track); const [savingLevel, setSavingLevel] = useState(false); const [levelErr, setLevelErr] = useState("");
  const [study, setStudy] = useState(""); const [otherStudy, setOtherStudy] = useState(""); const [phone, setPhone] = useState("");
  const studying = (study === "Other" ? otherStudy : study).trim();
  const [s2, finish, p2] = useActionState(finishOnboarding, undefined);
  const [step, setStep] = useState(0);
  const [name, setName] = useState(initialName);
  // The username is also the referral code, so no two people can share one. It follows the name until they type their own.
  const [typed, setTyped] = useState("");
  const uname = typed || name.toLowerCase().replace(/[^a-z0-9_]+/g, "").slice(0, 20);
  const [avail, setAvail] = useState<{ u: string; ok: boolean; why?: string; suggestion?: string } | null>(null);
  const check = avail?.u === uname ? avail : null;
  useEffect(() => {
    if (uname.length < 3) return;
    let live = true;
    const t = setTimeout(async () => {
      const { data } = await supabaseBrowser().rpc("username_check", { p: uname });
      // If the check itself cannot run, do not trap anyone on this screen: saving still refuses a taken name.
      if (live) setAvail({ u: uname, ...((data as { ok: boolean; why?: string; suggestion?: string } | null) ?? { ok: true }) });
    }, 350);
    return () => { live = false; clearTimeout(t); };
  }, [uname]);
  const [picked, setPicked] = useState<string[]>(courses.length === 1 ? [courses[0].id] : []);
  const [code, setCode] = useState("");
  const [refer, setRefer] = useState("");
  const [school, setSchool] = useState(""); const [otherSchool, setOtherSchool] = useState(""); const [showSchool, setShowSchool] = useState(true);
  // Answers are kept on the phone, so a reload or a slow connection never sends anyone back to the first question.
  const KEY = `xs-onb-${uid}`;
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try { const d = JSON.parse(localStorage.getItem(KEY) ?? "null"); if (d && Date.now() - d.t < 86400000) {
      if (d.name && !initialName) setName(d.name); if (d.typed) setTyped(d.typed); if (Array.isArray(d.picked) && d.picked.length) setPicked(d.picked.filter((x: string) => courses.some((c) => c.id === x)));
      if (d.school) setSchool(d.school); if (d.otherSchool) setOtherSchool(d.otherSchool); if (d.study) setStudy(d.study); if (d.otherStudy) setOtherStudy(d.otherStudy); if (d.phone) setPhone(d.phone);
      if (d.code) setCode(d.code); if (d.refer) setRefer(d.refer); if (typeof d.step === "number" && d.name) setStep(d.step);
    } } catch { /* ignore */ }
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { if (!ready) return; try { localStorage.setItem(KEY, JSON.stringify({ t: Date.now(), name, typed, picked, school, otherSchool, study, otherStudy, phone, code, refer, step })); } catch { /* ignore */ } }, [ready, name, typed, picked, school, otherSchool, study, otherStudy, phone, code, refer, step]);
  // Courses depend on the level, so after a level change the list reloads and any pick that no longer exists is dropped.
  useEffect(() => { setPicked((a) => { const keep = a.filter((x) => courses.some((c) => c.id === x)); return keep.length ? keep : courses.length === 1 ? [courses[0].id] : []; }); }, [courses]);
  const next = async () => {
    if (step === 0) void saveOnboardName(name);
    if (step === 1) void supabaseBrowser().rpc("set_username", { p: uname }).then();
    if (steps[step]?.id === "level") {
      setSavingLevel(true); setLevelErr("");
      const { error } = await supabaseBrowser().rpc("set_first_level", { p_track: level });
      setSavingLevel(false);
      if (error) { setLevelErr("That level could not be saved. Try again."); return; }
      if (level !== track) router.refresh();
    }
    setStep(step + 1);
  };
  const steps: { id?: string; pose: BeePose; say: string; ok: boolean; body: React.ReactNode }[] = [
    { pose: "welcome", say: "Hi, I am Xenia. What should I call you?", ok: name.trim().length >= 2, body: <>
      <input aria-label="Display name" autoFocus maxLength={40} className="input !text-lg" placeholder="Your first name" value={name} onChange={(e) => setName(e.target.value)} />
      <p className="text-xs font-semibold text-muted">Only this name is shown to classmates. Your email is never displayed.</p></> },
    { pose: "study", say: "Choose your username", ok: !!check?.ok, body: <>
      <div className="relative"><span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-muted" aria-hidden>@</span>
        <input aria-label="Username" className="input !pl-9 !text-lg" autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} maxLength={20} value={uname} onChange={(e) => setTyped(e.target.value.toLowerCase().replace(/[^a-z0-9_]+/g, ""))} /></div>
      <p role="status" className={`text-sm font-black ${check ? (check.ok ? "text-ok" : "text-bad") : "text-muted"}`}>{uname.length < 3 ? "Use at least 3 letters, numbers or underscores." : !check ? "Checking" : check.ok ? `@${uname} is yours.` : check.why === "taken" ? `Someone else already uses @${uname}. Choose another.` : "Use 3 to 20 letters, numbers or underscores."}</p>
      {check?.suggestion && <button type="button" className="btn w-full" onClick={() => setTyped(check.suggestion!)}>Use @{check.suggestion}</button>}
      <p className="text-xs font-semibold text-muted">Friends find you by this, and it is your referral code.</p></> },
    ...(tracks.length > 1 ? [{ id: "level", pose: "study" as BeePose, say: "Which level are you in?", ok: !!level && !savingLevel, body: <>
      {tracks.map((t) => <Opt key={t.id} on={level === t.id} onClick={() => setLevel(t.id)}>{t.title}</Opt>)}
      <p className="text-xs font-semibold text-muted">You can change your level later in Settings, but only twice a month. Changing level moves you to that level&apos;s leaderboard and league, so pick the one you are really in.</p>
      {levelErr && <p role="alert" className="text-sm font-black text-bad">{levelErr}</p>}</> }] : []),
    { pose: "encourage", say: "What do you want to start learning?", ok: picked.length > 0, body: <>{courses.map((c) => <Opt key={c.id} on={picked.includes(c.id)} onClick={() => setPicked((a) => a.includes(c.id) ? a.filter((x) => x !== c.id) : [...a, c.id])} multi><span className="font-black">{c.title}</span>{c.description && <span className="block text-sm font-semibold text-muted">{c.description}</span>}</Opt>)}
      {!courses.length && <Notice>No courses are published yet. Ask an administrator.</Notice>}</> },
    { pose: "encourage", say: "Which school are you from?", ok: schoolValue(school, otherSchool).length >= 2, body: <SchoolPicker school={school} other={otherSchool} show={showSchool} onSchool={setSchool} onOther={setOtherSchool} onShow={setShowSchool} /> },
    { pose: "study", say: "What course are you studying?", ok: studying.length >= 2, body: <>
      <select aria-label="Course of study" className="input !text-lg" value={study} onChange={(e) => setStudy(e.target.value)}><option value="" disabled>Choose your course</option>{STUDY_COURSES.map((c) => <option key={c}>{c}</option>)}</select>
      {study === "Other" && <input aria-label="Your course" className="input" maxLength={80} placeholder="Type your course" value={otherStudy} onChange={(e) => setOtherStudy(e.target.value)} />}</> },
    ...(needPhone ? [{ pose: "encourage" as BeePose, say: "What is your phone number?", ok: /^\+?\d{10,15}$/.test(phone.replace(/[\s().-]/g, "")), body: <>
      <input aria-label="Phone number" className="input !text-lg" type="tel" inputMode="tel" autoComplete="tel" placeholder="08012345678" value={phone} onChange={(e) => setPhone(e.target.value)} />
      <p className="text-xs font-semibold text-muted">So we can reach you when you win a prize. Only Xenia Sprint admins can see it.</p></> }] : []),
  ];
  steps.push({ pose: "congrats", say: "Do you have a class code? It is optional.", ok: true, body: <>
    <input aria-label="Class code" className="input uppercase tracking-widest" autoComplete="off" placeholder="Leave blank to learn on your own" value={code} onChange={(e) => setCode(e.target.value)} />
    <p className="text-xs font-semibold text-muted">A class code puts you on your class leaderboard. If you do not have one, just continue. You can add it later from the Compete tab.</p>
    <label htmlFor="ref-new" className="block pt-2 font-black">Did a friend refer you?</label>
    <input id="ref-new" className="input" autoCapitalize="none" autoComplete="off" placeholder="Their referral code (optional)" value={refer} onChange={(e) => setRefer(e.target.value)} />
    <p data-noplay className="text-xs font-semibold text-muted">You get 20% off your first month when you pay.</p></> });
  const last = step === steps.length - 1, cur = steps[step];
  // Signs out and returns to the start page, to use another account. Not a submit button, so Enter never triggers it.
  const leave = () => startTransition(() => { void signOut(); });
  return (
    <form action={finish} className="space-y-5" onKeyDown={(e) => { if (e.key !== "Enter" || (e.target as HTMLElement).tagName === "BUTTON") return; e.preventDefault(); if (!last && cur.ok) void next(); }}>
      <input type="hidden" name="name" value={name.trim()} /><input type="hidden" name="username" value={uname} /><input type="hidden" name="study" value={studying} /><input type="hidden" name="phone" value={phone} /><input type="hidden" name="school" value={schoolValue(school, otherSchool)} /><input type="hidden" name="show_school" value={showSchool ? "1" : "0"} /><input type="hidden" name="class_code" value={code.trim()} /><input type="hidden" name="referral" value={refer.trim()} />
      {picked.map((c) => <input key={c} type="hidden" name="courses" value={c} />)}
      <div className="flex items-center gap-3">
        {step > 0 ? <button type="button" aria-label="Back" className="text-muted" onClick={() => setStep(step - 1)}><Icon name="back" size={26} /></button> : <button type="button" onClick={leave} aria-label="Back to sign in" className="text-muted"><Icon name="back" size={26} /></button>}
        <div className="flex-1 h-3 rounded-full bg-line overflow-hidden" role="progressbar" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={steps.length}><div className="h-full rounded-full bg-ok transition-all" style={{ width: `${((step + 1) / steps.length) * 100}%` }} /></div>
      </div>
      <div className="flex items-center gap-3"><Bee pose={cur.pose} size={84} /><div className="rounded-2xl border-2 border-line bg-paper px-4 py-3 font-black text-lg leading-snug">{cur.say}</div></div>
      <div className="space-y-2">{cur.body}</div>
      {s2?.error && <Notice kind="bad">{s2.error}</Notice>}
      {/* The two buttons need their own keys. Sharing one, "Continue" turned into "submit" during the same tap, so the code screen sent itself before anyone could type. */}
      {last
        ? <button key="finish" type="submit" className="btn btn-gold w-full !min-h-14 !text-base" disabled={p2 || !cur.ok} aria-label="Start learning">{p2 ? "Saving" : code.trim() || refer.trim() ? "SAVE AND START LEARNING" : "SKIP AND START LEARNING"}</button>
        : <button key="next" type="button" className="btn btn-gold w-full !min-h-14 !text-base" disabled={!cur.ok} onClick={() => void next()} aria-label="Continue">{savingLevel ? "SAVING" : "CONTINUE"}</button>}
      {step === 0 && <p className="text-center"><button type="button" onClick={leave} className="font-black text-info uppercase tracking-wide text-xs p-3">Wrong account? Sign out</button></p>}
    </form>
  );
}

function Opt({ on, onClick, multi, children }: { on: boolean; onClick: () => void; multi?: boolean; children: React.ReactNode }) {
  return <button type="button" role={multi ? "checkbox" : "radio"} aria-checked={on} onClick={onClick} className={`w-full text-left rounded-2xl border-2 border-b-4 p-4 font-bold flex items-center gap-3 ${on ? "border-info bg-info-soft" : "border-line"}`}>
    <span className={`grid place-items-center size-6 shrink-0 border-2 ${multi ? "rounded-md" : "rounded-full"} ${on ? "border-info bg-info text-white" : "border-line"}`}>{on && <Icon name="check" size={14} />}</span><span className="min-w-0">{children}</span></button>;
}
