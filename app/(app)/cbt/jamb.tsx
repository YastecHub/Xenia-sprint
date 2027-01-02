"use client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { showXp } from "@/lib/xpToast";
import { Progress, type Hist, type Mod } from "./exam";

type Q = { id: string; stem: string; options: { id: string; text: string }[] };
type Mark = { id: string; correct: string; why: string | null };
type Sub = { mod: string; name: string; qs: Q[] };
type Saved = { subs: Sub[]; picked: Record<string, string>; ends: number; secs: number; tab: number; at: number[] };
const SAVED = "xs-cbt-jamb";
const LETTERS = "ABCDEF";
const MAX = 4;
/* As in the real UTME: 180 questions in two hours, so 40 seconds a question. */
const PER_Q = 40;
const count = (full: boolean, name: string) => (full ? (/english/i.test(name) ? 60 : 40) : 20);
const clock = (s: number) => `${s >= 3600 ? `${Math.floor(s / 3600)}:` : ""}${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
const tone = (v: number) => (v >= 70 ? "#58CC02" : v >= 50 ? "#FFC800" : "#FF4B4B");

/** The UTME computer test: up to four subjects on one paper, move between them freely, submit once. */
export function JambExam({ subjects, history }: { subjects: Mod[]; history: Hist[] }) {
  const router = useRouter();
  const [chosen, setChosen] = useState<string[]>([]);
  const [full, setFull] = useState(true);
  const [subs, setSubs] = useState<Sub[] | null>(null);
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [tab, setTab] = useState(0);
  const [at, setAt] = useState<number[]>([]);
  const [left, setLeft] = useState(0);
  const [marks, setMarks] = useState<Map<string, Mark> | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [asking, setAsking] = useState(false);
  const [hist, setHist] = useState(subjects[0]?.id ?? "");
  const ends = useRef(0), secs = useRef(0), sending = useRef(false);

  // A paper in progress is kept on the phone, so a lost network or a closed app does not lose it.
  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(SAVED) ?? "null") as Saved | null;
      if (!s?.subs?.length || Date.now() - s.ends > 86400000) return;
      ends.current = s.ends; secs.current = s.secs; setPicked(s.picked ?? {}); setTab(s.tab ?? 0); setAt(s.at ?? []);
      setLeft(Math.max(0, Math.round((s.ends - Date.now()) / 1000))); setSubs(s.subs);
    } catch { /* nothing saved */ }
  }, []);
  useEffect(() => {
    try {
      if (subs && !marks) localStorage.setItem(SAVED, JSON.stringify({ subs, picked, tab, at, ends: ends.current, secs: secs.current }));
      else if (marks) localStorage.removeItem(SAVED);
    } catch { /* private window */ }
  }, [subs, picked, tab, at, marks]);

  const toggle = (id: string) => { setError(""); setChosen((c) => (c.includes(id) ? c.filter((x) => x !== id) : c.length >= MAX ? c : [...c, id])); };
  const picks = subjects.filter((s) => chosen.includes(s.id));
  const total = picks.reduce((a, s) => a + count(full, s.title), 0);

  const start = async () => {
    setError(""); setBusy(true);
    const got = await Promise.all(picks.map(async (s) => {
      const { data, error: e } = await supabaseBrowser().rpc("cbt_paper", { p_module: s.id, p_count: count(full, s.title) });
      return { mod: s.id, name: s.title, qs: (data as Q[] | null) ?? [], failed: !!e };
    }));
    setBusy(false);
    if (got.some((g) => g.failed)) { setError("The exam could not be loaded. Check your network and try again."); return; }
    const empty = got.find((g) => !g.qs.length);
    if (empty) { setError(`There are no questions for ${empty.name} yet.`); return; }
    const t = got.reduce((a, g) => a + g.qs.length, 0) * PER_Q;
    secs.current = t; ends.current = Date.now() + t * 1000;
    setSubs(got.map(({ mod, name, qs }) => ({ mod, name, qs }))); setPicked({}); setMarks(null); setTab(0); setAt(got.map(() => 0)); setLeft(t);
    window.scrollTo({ top: 0 });
  };

  const submit = useCallback(async () => {
    if (!subs || sending.current) return;
    sending.current = true; setBusy(true); setError(""); setAsking(false);
    const sb = supabaseBrowser();
    const got = await Promise.all(subs.map((s) => sb.rpc("cbt_mark", { p_module: s.mod, p_answers: Object.fromEntries(s.qs.map((q) => [q.id, picked[q.id] ?? ""])) })));
    sending.current = false; setBusy(false);
    if (got.some((g) => g.error)) { setError("Your paper could not be marked yet. It is saved here: submit again when your network is back."); return; }
    setMarks(new Map(got.flatMap((g) => (g.data as Mark[] | null) ?? []).map((m) => [m.id, m])));
    setTab(0);
    const used = Math.max(0, secs.current - Math.max(0, Math.round((ends.current - Date.now()) / 1000)));
    subs.forEach((s, i) => {
      const answers = Object.fromEntries(s.qs.map((q) => [q.id, picked[q.id] ?? ""]));
      const done = s.qs.filter((q) => picked[q.id]).length;
      // A subject only counts, and only pays XP, when at least half of it was answered.
      if (done * 2 < s.qs.length) return;
      const key = new Map(((got[i].data as Mark[] | null) ?? []).map((m) => [m.id, m.correct]));
      const good = s.qs.filter((q) => picked[q.id] && picked[q.id] === key.get(q.id)).length;
      const share = Math.round((used * s.qs.length) / subs.reduce((a, x) => a + x.qs.length, 0));
      void sb.rpc("cbt_record", { p_module: s.mod, p_answers: answers, p_secs: share });
      void sb.rpc("award_exam", { p_module: s.mod, p_n: s.qs.length, p_good: good, p_secs: share, p_limit: s.qs.length * PER_Q, p_answered: done }).then((r) => { if (typeof r.data === "number" && r.data > 0) showXp(r.data, `${s.name} mock finished`); });
    });
    window.scrollTo({ top: 0 });
  }, [subs, picked]);
  const send = useRef(submit);
  useEffect(() => { send.current = submit; }, [submit]);

  const running = !!subs && !marks;
  useEffect(() => {
    if (!running) return;
    document.documentElement.setAttribute("data-exam", "");
    let over = false;
    const tick = () => {
      const s = Math.max(0, Math.round((ends.current - Date.now()) / 1000));
      setLeft(s);
      if (s === 0 && !over) { over = true; void send.current(); }
    };
    const t = setInterval(tick, 1000);
    const again = () => { if (Date.now() >= ends.current) void send.current(); };
    window.addEventListener("xs-back", again);
    return () => { clearInterval(t); window.removeEventListener("xs-back", again); document.documentElement.removeAttribute("data-exam"); };
  }, [running]);

  const sub = subs?.[tab];
  const i = Math.min(at[tab] ?? 0, (sub?.qs.length ?? 1) - 1);
  const go = (n: number) => setAt((a) => { const b = [...a]; b[tab] = n; return b; });
  const next = () => { if (!subs || !sub) return; if (i < sub.qs.length - 1) go(i + 1); else if (tab < subs.length - 1) setTab(tab + 1); };
  const prev = () => { if (i > 0) go(i - 1); else if (tab > 0) setTab(tab - 1); };
  const move = useRef({ next, prev });
  useEffect(() => { move.current = { next, prev }; });
  useEffect(() => {
    if (!running) return;
    const key = (e: KeyboardEvent) => { if (e.key === "ArrowRight") move.current.next(); else if (e.key === "ArrowLeft") move.current.prev(); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [running]);

  if (!subs || !sub) return (
    <div className="max-w-xl lg:max-w-3xl mx-auto space-y-4">
      <div><h1 className="text-2xl">UTME CBT mock</h1><p className="text-sm font-semibold text-muted">Pick up to {MAX} subjects. Move between them during the exam, just like in JAMB.</p></div>
      {!subjects.length ? <p className="card text-center font-bold text-muted">Enrol in a subject to take a mock exam.</p> : <>
        <ul className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 p-0" aria-label="Subjects">{subjects.map((s) => { const on = chosen.includes(s.id), full4 = !on && chosen.length >= MAX; return (
          <li key={s.id}><button type="button" aria-pressed={on} disabled={full4} onClick={() => toggle(s.id)} className={`cbt-sub${on ? " on" : ""}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.cover} alt="" />
            <span>{s.title}</span>
            <i aria-hidden>{on ? chosen.indexOf(s.id) + 1 : ""}</i>
          </button></li>); })}</ul>
        <p className="text-center text-xs font-black text-muted">{chosen.length} of {MAX} chosen</p>
        <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Exam style">{[["UTME standard", "60 English, 40 others", true], ["Short practice", "20 a subject", false]].map(([t, d, v]) => (
          <button key={String(t)} type="button" role="radio" aria-checked={full === v} onClick={() => setFull(v as boolean)} className={`rounded-2xl border-2 border-b-4 px-2 py-3 text-center ${full === v ? "border-info bg-info-soft" : "border-line"}`}>
            <span className="block font-black">{t}</span><span className="block text-xs font-semibold text-muted">{d}</span></button>))}</div>
        {error && <p role="alert" className="font-bold text-bad">{error}</p>}
        <button type="button" className="btn btn-gold w-full !min-h-14 text-lg" disabled={busy || !chosen.length} onClick={start}>{busy ? "Setting your paper" : "Start exam"}</button>
        {total > 0 && <p className="text-center text-sm font-bold text-muted">{total} questions in {clock(total * PER_Q)}.</p>}
        {history.length > 0 && <div className="seg overflow-x-auto" role="tablist" aria-label="Subject performance">{subjects.filter((s) => history.some((h) => h.m === s.id)).map((s) => <button key={s.id} type="button" role="tab" aria-selected={hist === s.id} className={hist === s.id ? "on" : ""} onClick={() => setHist(s.id)}>{s.title}</button>)}</div>}
        <Progress history={history} modules={subjects} mod={history.some((h) => h.m === hist) ? hist : history[0]?.m ?? hist} />
      </>}
    </div>);

  const tabs = (
    <div className="cbt-tabs" role="tablist" aria-label="Subjects">{subs.map((s, k) => { const done = s.qs.filter((q) => picked[q.id]).length, good = marks ? s.qs.filter((q) => picked[q.id] && marks.get(q.id)?.correct === picked[q.id]).length : 0; return (
      <button key={s.mod} type="button" role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}><b>{s.name}</b><small>{marks ? `${good}/${s.qs.length}` : `${done}/${s.qs.length}`}</small></button>); })}</div>);

  if (marks) {
    const right = (s: Sub) => s.qs.filter((q) => picked[q.id] && marks.get(q.id)?.correct === picked[q.id]).length;
    const score = subs.reduce((a, s) => a + Math.round((right(s) / s.qs.length) * 100), 0);
    return (
      <div className="max-w-xl lg:max-w-3xl mx-auto space-y-3">
        <div className="card space-y-3 text-center">
          <h1 className="text-4xl">{score}<span className="text-xl text-muted"> / {subs.length * 100}</span></h1>
          <ul className="space-y-2 p-0 text-left">{subs.map((s) => { const g = right(s), v = Math.round((g / s.qs.length) * 100); return (
            <li key={s.mod} className="flex items-center gap-3"><span className="w-[38%] truncate text-sm font-black">{s.name}</span><span className="h-2 flex-1 overflow-hidden rounded-full bg-line"><span className="block h-full rounded-full" style={{ width: `${Math.max(3, v)}%`, background: tone(v) }} /></span><span className="w-14 text-right text-xs font-black">{g}/{s.qs.length}</span></li>); })}</ul>
          <p className="text-xs font-semibold text-muted">Each subject is scored out of 100. A subject counts when at least half of it was answered.</p>
          <button type="button" className="btn btn-gold w-full" onClick={() => { setSubs(null); setMarks(null); router.refresh(); }}>Take another</button>
        </div>
        {tabs}
        {sub.qs.map((q, n) => { const m = marks.get(q.id), mine = picked[q.id]; return (
          <div key={q.id} className="card space-y-2"><p className="whitespace-pre-line font-black">{n + 1}. {q.stem}</p>
            {q.options.filter((o) => o.id === m?.correct || o.id === mine).map((o) => (
              <p key={o.id} className={`rounded-xl px-3 py-2 text-sm font-bold ${o.id === m?.correct ? "bg-ok-soft text-ok" : "bg-bad-soft text-bad-dark"}`}>{o.id === m?.correct ? "Correct answer: " : "Your answer: "}{o.text}</p>))}
            {!mine && <p className="text-sm font-bold text-muted">You did not answer this one.</p>}
            {m?.why && <p className="text-sm font-semibold text-muted">{m.why}</p>}
          </div>); })}
      </div>);
  }

  const q = sub.qs[i], answered = subs.reduce((a, s) => a + s.qs.filter((x) => picked[x.id]).length, 0), all = subs.reduce((a, s) => a + s.qs.length, 0);
  return (
    <div className="fixed inset-0 z-[120] overflow-y-auto bg-[var(--page-bg,var(--color-snow))]" style={{ paddingTop: "env(safe-area-inset-top, 0px)", paddingBottom: "env(safe-area-inset-bottom, 0px)" }}>
      <div className="cbt-run mx-auto space-y-4 p-4">
        <div className="flex items-center gap-3 font-black"><span className={`sec-chip ${left < 300 ? "!bg-bad-soft !text-bad-dark" : ""}`} role="timer">{clock(left)}</span><span className="flex-1 text-right text-xs text-muted">{answered} of {all} answered</span>
          <button type="button" className="btn btn-gold !min-h-10 !px-4" disabled={busy} onClick={() => setAsking(true)}>{busy ? "Marking" : "Submit"}</button></div>
        {tabs}
        {error && <p role="alert" className="font-bold text-bad">{error}</p>}
        <div className="cbt-cols">
          <div className="space-y-3">
            <p className="text-xs font-black uppercase tracking-wide text-muted">{sub.name} · Question {i + 1} of {sub.qs.length}</p>
            <h1 className="whitespace-pre-line text-lg leading-snug">{q.stem}</h1>
            <div className="space-y-2" role="radiogroup" aria-label="Answers">{q.options.map((o, k) => (
              <button key={o.id} type="button" role="radio" data-choice={LETTERS[k]} aria-checked={picked[q.id] === o.id} onClick={() => setPicked((p) => ({ ...p, [q.id]: o.id }))}
                className={`flex w-full items-center gap-3 rounded-2xl border-2 border-b-4 p-3 text-left font-bold ${picked[q.id] === o.id ? "border-info bg-info-soft" : "border-line"}`}><b className="grid size-8 shrink-0 place-items-center rounded-lg border-2 border-line text-sm">{LETTERS[k]}</b>{o.text}</button>))}</div>
            <div className="flex gap-2"><button type="button" className="btn flex-1" disabled={tab === 0 && i === 0} onClick={prev}>Back</button>
              <button type="button" className="btn flex-1" disabled={tab === subs.length - 1 && i === sub.qs.length - 1} onClick={next}>Next</button></div>
          </div>
          <div className="cbt-grid"><div className="grid grid-cols-8 sm:grid-cols-10 lg:grid-cols-6 gap-1.5">{sub.qs.map((x, n) => <button key={x.id} type="button" aria-label={`Question ${n + 1}${picked[x.id] ? ", answered" : ""}`} aria-current={n === i} onClick={() => go(n)}
            className={`grid h-9 place-items-center rounded-lg border-2 text-xs font-black ${n === i ? "border-ink" : picked[x.id] ? "border-info" : "border-line"} ${picked[x.id] ? "bg-info-soft text-info" : "text-muted"}`}>{n + 1}</button>)}</div></div>
        </div>
        {asking && <div className="confirm-back" onClick={() => setAsking(false)}><div role="alertdialog" aria-modal="true" aria-label="Submit the exam" onClick={(e) => e.stopPropagation()} className="mx-auto w-full max-w-xl space-y-3 rounded-t-3xl bg-paper p-5" style={{ paddingBottom: "calc(1.25rem + env(safe-area-inset-bottom, 0px))" }}>
          <h2 className="text-xl font-black">Submit your exam?</h2><p className="font-semibold text-muted">You have answered {answered} of {all}.</p>
          <button type="button" className="btn btn-gold w-full" disabled={busy} onClick={() => void submit()}>Submit now</button>
          <button type="button" className="w-full min-h-11 font-black text-muted" onClick={() => setAsking(false)}>Keep going</button></div></div>}
      </div>
    </div>);
}
