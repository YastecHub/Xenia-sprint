"use client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { showXp } from "@/lib/xpToast";
import { gradeXFast } from "@/lib/quizClient";

export type Mod = { id: string; code: string; title: string; cover: string; sem?: number; group?: string; own?: boolean; level?: string; lessons?: string[]; mixed?: boolean };
const MED = ["Anatomy", "Physiology", "Biochemistry"];
type Q = { id: string; stem: string; qtype?: string; options: { id: string; text: string }[] };
type Mark = { id: string; correct: string; why: string | null; ok?: boolean; key?: string };
const SIZES = [20, 40, 60];
/* Calculation papers (physics, maths) get one minute a question plus five; the rest get 45 seconds a question. */
const seconds = (n: number, code: string) => /^(PHY|MTH)\b/i.test(code) ? (n + 5) * 60 : n * 45;
const SAVED = "xs-cbt";
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** A timed paper like the school's computer test: move between questions freely, submit once, then review. */
export type Hist = { m: string; n: number; g: number; at: string; topics: { t: string; g: number; n: number }[] };
const pc = (g: number, n: number) => (n ? Math.round((g / n) * 100) : 0);
const tone = (v: number) => (v >= 70 ? "#58CC02" : v >= 50 ? "#FFC800" : "#FF4B4B");
const when = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

/** What the learner's past mock exams say, kept small: one card with three tabs. */
export function Progress({ history, modules, mod }: { history: Hist[]; modules: Mod[]; mod: string }) {
  const [tab, setTab] = useState(0);
  const mine = history.filter((h) => h.m === mod); // newest first
  if (!history.length) return (<p className="rounded-2xl bg-snow px-4 py-3 text-center text-sm font-semibold text-muted">Finish an exam and your scores and weak topics show up here.</p>);
  const tot = mine.reduce((a, h) => a + h.n, 0), good = mine.reduce((a, h) => a + h.g, 0);
  const topic = new Map<string, { g: number; n: number }>(); for (const h of mine) for (const t of h.topics) { const c = topic.get(t.t) ?? { g: 0, n: 0 }; c.g += t.g; c.n += t.n; topic.set(t.t, c); }
  const ts = [...topic.entries()].map(([t, v]) => ({ t, v: pc(v.g, v.n), n: v.n })).filter((x) => x.n >= 2).sort((a, b) => b.v - a.v);
  const strong = ts.filter((x) => x.v >= 60).slice(0, 2), weak = [...ts].reverse().filter((x) => x.v < 70 && !strong.includes(x)).slice(0, 2);
  const series = mine.slice(0, 8).reverse();
  const Row = ({ t, v, c }: { t: string; v: number; c: string }) => (<li className="flex items-center gap-3"><span className="w-[46%] truncate text-sm font-bold">{t}</span><span className="h-1.5 flex-1 overflow-hidden rounded-full bg-line"><span className="block h-full rounded-full" style={{ width: `${Math.max(4, v)}%`, background: c }} /></span><span className="w-9 text-right text-xs font-black" style={{ color: c }}>{v}%</span></li>);
  return (<div className="rounded-2xl border-2 border-line bg-paper p-3">
    <div className="seg" role="tablist" aria-label="Progress">{["Scores", "Topics", "History"].map((l, i) => <button key={l} type="button" role="tab" aria-selected={tab === i} className={tab === i ? "on" : ""} onClick={() => setTab(i)}>{l}</button>)}</div>
    <div className="px-1 pt-3">
      {tab === 0 && (mine.length ? <div className="space-y-3">
        <p className="text-sm font-bold text-muted"><b className="text-ink">{mine.length}</b> exam{mine.length === 1 ? "" : "s"} · <b className="text-ink">{pc(good, tot)}%</b> average · <b className="text-ink">{Math.max(...mine.map((h) => pc(h.g, h.n)))}%</b> best</p>
        <div className="flex h-16 items-end gap-1.5">{series.map((h, i) => { const v = pc(h.g, h.n); return <div key={i} title={`${v}%`} className="flex-1 rounded-t-md" style={{ height: `${Math.max(8, v)}%`, background: tone(v) }} />; })}</div>
      </div> : <p className="py-2 text-center text-sm font-semibold text-muted">No exams in this course yet.</p>)}
      {tab === 1 && (strong.length || weak.length ? <ul className="space-y-2.5">{strong.map((x) => <Row key={x.t} t={x.t} v={x.v} c="#58CC02" />)}{weak.map((x) => <Row key={x.t} t={x.t} v={x.v} c="#FF4B4B" />)}</ul> : <p className="py-2 text-center text-sm font-semibold text-muted">Take a couple of exams to see your strong and weak topics.</p>)}
      {tab === 2 && <ul className="space-y-2">{history.slice(0, 4).map((h, i) => { const m = modules.find((x) => x.id === h.m); const v = pc(h.g, h.n); return (<li key={i} className="flex items-center justify-between gap-3 text-sm"><span className="min-w-0 truncate font-bold">{m?.code || m?.title || "Course"} <span className="font-semibold text-muted">· {when(h.at)}</span></span><span className="shrink-0 font-black" style={{ color: tone(v) }}>{h.g}/{h.n}</span></li>); })}</ul>}
    </div>
  </div>);
}

export function Exam({ modules, history }: { modules: Mod[]; history: Hist[] }) {
  const router = useRouter();
  const [mod, setMod] = useState(modules[0]?.id ?? "");
  const [size, setSize] = useState(20);
  const [paper, setPaper] = useState<Q[] | null>(null);
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [left, setLeft] = useState(0);
  const [marks, setMarks] = useState<Map<string, Mark> | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const ends = useRef(0);
  const [picking, setPicking] = useState(false);
  const [counted, setCounted] = useState(true);
  const [leaving, setLeaving] = useState(false);
  const [view, setView] = useState<"mine" | "other">(() => (modules.find((m) => m.id === (modules[0]?.id ?? ""))?.own === false ? "other" : "mine"));
  const hasOther = modules.some((m) => m.own === false), hasMine = modules.some((m) => m.own !== false);
  const shown = modules.filter((m) => (view === "other") === (m.own === false));
  const sems = [...new Set(shown.map((x) => x.sem ?? 1))].sort();
  const [sem, setSem] = useState(1);
  const chosen = modules.find((m) => m.id === mod);
  useEffect(() => {
    if (!picking) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setPicking(false); };
    document.addEventListener("keydown", esc); document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", esc); document.body.style.overflow = ""; };
  }, [picking]);

  // A paper in progress is kept on the phone, so a lost network or a closed app does not lose it.
  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(SAVED) ?? "null") as { mod: string; paper: Q[]; picked: Record<string, string>; ends: number; at: number } | null;
      if (!s?.paper?.length || Date.now() - s.ends > 86400000 || !modules.some((m) => m.id === s.mod)) return;
      ends.current = s.ends; setMod(s.mod); setPicked(s.picked ?? {}); setAt(s.at ?? 0); setLeft(Math.max(0, Math.round((s.ends - Date.now()) / 1000))); setPaper(s.paper);
    } catch { /* nothing saved */ }
  }, [modules]);
  useEffect(() => {
    try { if (paper && !marks) localStorage.setItem(SAVED, JSON.stringify({ mod, paper, picked, at, ends: ends.current })); else if (marks) localStorage.removeItem(SAVED); } catch { /* private window */ }
  }, [mod, paper, picked, at, marks]);

  const start = async () => {
    setError("");
        setBusy(true);
    const { data, error: e } = await supabaseBrowser().rpc(chosen?.mixed ? "cbt_paper_m" : "cbt_paper", { p_module: mod, p_count: size });
    setBusy(false);
    const qs = (data as Q[] | null) ?? [];
    if (e || !qs.length) { setError(e ? "The exam could not be loaded. Please try again." : "There are no questions for this course yet."); return; }
    const secs = seconds(qs.length, chosen?.code ?? "");
    ends.current = Date.now() + secs * 1000;
    setPaper(qs); setAt(0); setPicked({}); setMarks(null); setLeft(secs);
    window.scrollTo({ top: 0 });
  };
  const submit = useCallback(async () => {
    if (!paper) return;
    setBusy(true); setError("");
    const mixedNow = !!chosen?.mixed;
    const answers = Object.fromEntries(paper.map((q) => [q.id, picked[q.id] ?? ""]));
    const mcqAns = Object.fromEntries(paper.filter((q) => q.qtype !== "type").map((q) => [q.id, picked[q.id] ?? ""]));
    const { data, error: e } = await supabaseBrowser().rpc("cbt_mark", { p_module: mod, p_answers: mcqAns });
    if (e) { setBusy(false); setError("Your paper could not be marked. Check your network and submit again."); return; }
    const marked = ((data as Mark[] | null) ?? []).map((m) => ({ ...m, ok: picked[m.id] === m.correct }));
    // Typed answers are marked one by one, the same way as in lessons.
    const typed = await Promise.all(paper.filter((q) => q.qtype === "type").map(async (q) => {
      const t = (picked[q.id] ?? "").trim();
      if (!t) return { id: q.id, correct: "", why: null, ok: false } as Mark;
      const g = await gradeXFast(q.id, t);
      return { id: q.id, correct: "", why: g?.explanation ?? null, ok: !!g?.correct, key: g && !g.correct ? String(g.key ?? "") : t } as Mark;
    }));
    setBusy(false);
    const all = [...marked, ...typed];
    setMarks(new Map(all.map((m) => [m.id, m])));
    const good = all.filter((m) => m.ok).length;
    const answeredN = paper.filter((q) => (picked[q.id] ?? "").trim() !== "").length;
    // An exam only counts, and only pays XP, when at least half of the paper was answered.
    const ok = answeredN * 2 >= paper.length;
    setCounted(ok);
    if (ok) {
      const used = Math.max(0, seconds(paper.length, chosen?.code ?? "") - left);
      if (!mixedNow) void supabaseBrowser().rpc("cbt_record", { p_module: mod, p_answers: answers, p_secs: used });
      void supabaseBrowser().rpc("award_exam", { p_module: mod, p_n: paper.length, p_good: good, p_secs: used, p_limit: seconds(paper.length, chosen?.code ?? ""), p_answered: answeredN }).then((r) => { if (typeof r.data === "number" && r.data > 0) showXp(r.data, "Mock exam finished"); });
    }
    window.scrollTo({ top: 0 });
  }, [paper, picked, mod, left, chosen]);
  const send = useRef(submit);
  useEffect(() => { send.current = submit; }, [submit]);
  const running = !!paper && !marks;
  useEffect(() => {
    if (!running) return;
    document.documentElement.setAttribute("data-exam", "");
    return () => document.documentElement.removeAttribute("data-exam");
  }, [running]);
  // Time ran out while there was no network: send the paper as soon as it returns.
  useEffect(() => {
    if (!running) return;
    const again = () => { if (Date.now() >= ends.current) void send.current(); };
    window.addEventListener("xs-back", again);
    return () => window.removeEventListener("xs-back", again);
  }, [running]);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      const s = Math.max(0, Math.round((ends.current - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) { clearInterval(t); void send.current(); }
    }, 1000);
    return () => clearInterval(t);
  }, [running]);

  if (!paper) return (
    <div className="max-w-xl mx-auto space-y-4">
      <div><h1 className="text-2xl">CBT mock exam</h1><p className="text-sm font-semibold text-muted">A timed test from one course. You see your score and the answers at the end.</p></div>
      {!chosen ? <p className="card text-center font-bold text-muted">Enrol in a subject to take a mock exam.</p> : <>
        <button type="button" aria-haspopup="dialog" onClick={() => setPicking(true)} className="relative block w-full overflow-hidden rounded-3xl border-2 border-b-4 border-line text-left active:translate-y-px">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={chosen.cover} alt="" className="h-52 w-full object-contain bg-snow p-3" />
          <span aria-hidden className="absolute inset-0" style={{ background: "linear-gradient(transparent 55%, rgba(0,0,0,.62))" }} />
          <span className="absolute right-3 top-3 rounded-full bg-black/60 px-3 py-1.5 text-xs font-black text-white">Change course</span>
          <span className="absolute inset-x-4 bottom-3 text-white">{chosen.code && <span className="block text-xs font-black uppercase tracking-widest" style={{ color: "#FFC800" }}>{chosen.code}</span>}<span className="block text-xl font-black leading-tight">{chosen.title}</span></span>
        </button>
        <div>
          <p className="mb-2 px-1 text-sm font-black uppercase tracking-wide text-muted">How many questions</p>
          <div className="grid grid-cols-3 gap-2.5" role="radiogroup" aria-label="Number of questions">{SIZES.map((n, k) => { const on = size === n; return (
            <button key={n} type="button" role="radio" aria-checked={on} onClick={() => setSize(n)} className="rounded-2xl border-2 border-b-4 px-1 py-3 text-center active:translate-y-px" style={{ borderColor: on ? "#FFC800" : "var(--color-line)", background: on ? "color-mix(in srgb, #FFC800 16%, var(--color-paper))" : "var(--color-paper)" }}>
              <span className="block text-3xl font-black leading-none">{n}</span>
              <span className="mt-1 block text-xs font-black">{["Quick", "Standard", "Full paper"][k]}</span>
              <span className="block text-xs font-semibold text-muted">{Math.round(seconds(n, chosen.code) / 60)} min</span>
            </button>); })}</div>
        </div>
        {error && <p role="alert" className="font-bold text-bad">{error}</p>}
        <button type="button" className="btn btn-gold w-full !min-h-14 text-lg" style={{ color: "#3a2a00" }} disabled={busy} onClick={start}>{busy ? "Setting your paper" : "Start exam"}</button>
        <p className="text-center text-sm font-bold text-muted">{size} questions in {clock(seconds(size, chosen.code))}. Move back and forth, then submit.</p>
        <Progress history={history} modules={modules} mod={mod} />
      </>}
      {picking && <div className="confirm-back" onClick={() => setPicking(false)}>
        <div role="dialog" aria-modal="true" aria-label="Choose a course" onClick={(e) => e.stopPropagation()} className="mx-auto flex max-h-[80dvh] w-full max-w-xl flex-col rounded-t-3xl bg-paper p-4" style={{ paddingBottom: "calc(1rem + env(safe-area-inset-bottom))" }}>
          <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-black">Choose a course</h2><button type="button" className="font-black text-info" onClick={() => setPicking(false)}>Close</button></div>
          {hasOther && hasMine && <div className="seg mb-3" role="tablist" aria-label="Level"><button type="button" role="tab" aria-selected={view === "mine"} className={view === "mine" ? "on" : ""} onClick={() => { setView("mine"); setSem(1); }}>My level</button><button type="button" role="tab" aria-selected={view === "other"} className={view === "other" ? "on" : ""} onClick={() => { setView("other"); setSem(1); }}>Other levels</button></div>}
          {sems.length > 1 && <div className="seg mb-3" role="tablist" aria-label="Semester">{sems.map((n) => <button key={n} type="button" role="tab" aria-selected={sem === n} className={sem === n ? "on" : ""} onClick={() => setSem(n)}>{["First", "Second", "Third"][n - 1]} semester</button>)}</div>}
          <div className="min-h-0 overflow-y-auto space-y-3 p-0.5">{[...new Set(shown.map((m) => (view === "other" ? m.level ?? "" : "")))].map((lv) => (<div key={lv} className="space-y-2">{lv && <h3 className="px-1 font-black">{lv}</h3>}
          <ul className="lib-grid content-start p-0">{shown.filter((m) => (sems.length < 2 || (m.sem ?? 1) === sem) && (view !== "other" || (m.level ?? "") === lv)).map((m) => { const on = m.id === mod; const solid = m.cover.includes("mod-l100"); return (
            <li key={m.id}><button type="button" aria-pressed={on} onClick={() => { setMod(m.id); setPicking(false); setError(""); }} className="lib-tile w-full text-left" style={on ? { outline: "3px solid #FFC800" } : undefined}>
              <span className="lib-tile-cov" data-tone={/^(Biology|Zoology)$/.test(m.group ?? "") ? "Biological" : /^(Chemistry|Pharmacy)$/.test(m.group ?? "") ? "Chemical" : /^(Physics|Mathematics|Computing|General)$/.test(m.group ?? "") ? "Physical" : m.group} data-solid={solid || undefined} data-med={MED.includes(m.group ?? "") ? m.group : undefined}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {!solid && !MED.includes(m.group ?? "") && <img src={m.cover} alt="" className="lib-cov-wm" aria-hidden />}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={m.cover} alt="" className="lib-cov-fg" />
              </span>
              <span className="lib-tile-tx"><span className="block font-black">{m.code}</span><span className="block text-xs font-semibold text-muted lib-tile-title">{m.title}</span></span>
            </button></li>); })}</ul></div>))}</div>
        </div>
      </div>}
    </div>);

  if (marks) {
    const score = paper.filter((q) => marks.get(q.id)?.ok).length;
    return (
      <div className="max-w-xl mx-auto space-y-3">
        <div className="card text-center space-y-2"><h1 className="text-3xl">{score} of {paper.length}</h1><p className="font-bold text-muted">{Math.round((score / paper.length) * 100)}%</p>
          {!counted && <p className="rounded-xl bg-snow px-3 py-2 text-sm font-bold text-muted">This exam was not counted. Answer at least half of the questions for it to count and earn XP.</p>}
          <button type="button" className="btn btn-gold w-full" onClick={() => { setPaper(null); setMarks(null); router.refresh(); }}>Take another</button></div>
        {paper.map((q, i) => { const m = marks.get(q.id), mine = picked[q.id]; return (
          <div key={q.id} className="card space-y-2"><p className="font-black">{i + 1}. {q.stem}</p>
            {q.qtype === "type" && <p className={`rounded-xl px-3 py-2 text-sm font-bold ${m?.ok ? "bg-ok-soft text-ok" : "bg-bad-soft text-bad-dark"}`}>{m?.ok ? "Correct: " : "Your answer: "}{mine || "(blank)"}</p>}
            {q.qtype === "type" && !m?.ok && m?.key && <p className="rounded-xl bg-ok-soft px-3 py-2 text-sm font-bold text-ok">Correct answer: {m.key}</p>}
            {q.options.filter((o) => o.id === m?.correct || o.id === mine).map((o) => (
              <p key={o.id} className={`rounded-xl px-3 py-2 text-sm font-bold ${o.id === m?.correct ? "bg-ok-soft text-ok" : "bg-bad-soft text-bad-dark"}`}>{o.id === m?.correct ? "Correct answer: " : "Your answer: "}{o.text}</p>))}
            {!mine && <p className="text-sm font-bold text-muted">You did not answer this one.</p>}
            {m?.why && <p className="text-sm font-semibold text-muted">{m.why}</p>}
          </div>); })}
      </div>);
  }

  const q = paper[at], answered = paper.filter((x) => picked[x.id]).length;
  return (
    <div className="fixed inset-0 z-[120] overflow-y-auto bg-[var(--page-bg,var(--color-snow))]" style={{ paddingTop: "env(safe-area-inset-top, 0px)", paddingBottom: "env(safe-area-inset-bottom, 0px)" }}>
    <div className="cbt-run mx-auto space-y-4 p-4">
      <div className="flex items-center gap-3 font-black"><button type="button" aria-label="Leave the exam" onClick={() => setLeaving(true)} className="grid size-9 place-items-center text-muted"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg></button><span className="flex-1">Question {at + 1} of {paper.length}</span><span className={`sec-chip ${left < 60 ? "!bg-bad-soft !text-bad-dark" : ""}`} role="timer">{clock(left)}</span></div>
      <h1 className="text-xl leading-snug">{q.stem}</h1>
      {q.qtype === "type" ? <textarea aria-label="Your answer" rows={4} className="input w-full" placeholder="Type your answer" value={picked[q.id] ?? ""} onChange={(e) => setPicked((p) => ({ ...p, [q.id]: e.target.value }))} /> :
      <div className="space-y-2" role="radiogroup" aria-label="Answers">
        {q.options.map((o) => <button key={o.id} type="button" role="radio" aria-checked={picked[q.id] === o.id} onClick={() => setPicked((p) => ({ ...p, [q.id]: o.id }))}
          className={`w-full text-left rounded-2xl border-2 border-b-4 p-4 font-bold ${picked[q.id] === o.id ? "border-info bg-info-soft" : "border-line"}`}>{o.text}</button>)}
      </div>}
      <div className="flex gap-2"><button type="button" className="btn flex-1" disabled={at === 0} onClick={() => setAt(at - 1)}>Back</button>
        <button type="button" className="btn flex-1" disabled={at === paper.length - 1} onClick={() => setAt(at + 1)}>Next</button></div>
      <div className="rounded-2xl border-2 border-line p-3">
        <div className="mb-2 flex items-center justify-between text-xs font-black text-muted"><span>Questions</span><span>{answered} of {paper.length} answered</span></div>
        <div className="grid grid-cols-10 gap-1.5">{paper.map((x, i) => <button key={x.id} type="button" aria-label={`Question ${i + 1}${picked[x.id] ? ", answered" : ""}`} aria-current={i === at} onClick={() => setAt(i)}
          className={`grid h-8 place-items-center rounded-lg border-2 text-xs font-black ${i === at ? "border-ink" : picked[x.id] ? "border-info" : "border-line"} ${picked[x.id] ? "bg-info-soft text-info" : "text-muted"}`}>{i + 1}</button>)}</div></div>
      {error && <p role="alert" className="font-bold text-bad">{error}</p>}
      <button type="button" className="btn btn-gold w-full" disabled={busy} onClick={() => { if (answered === paper.length || window.confirm(`You have answered ${answered} of ${paper.length}. Submit anyway?`)) void submit(); }}>{busy ? "Marking" : "Submit exam"}</button>
      {leaving && <div className="confirm-back" onClick={() => setLeaving(false)}><div role="alertdialog" aria-modal="true" aria-label="Leave the exam" onClick={(e) => e.stopPropagation()} className="mx-auto w-full max-w-xl space-y-3 rounded-t-3xl bg-paper p-5" style={{ paddingBottom: "calc(1.25rem + env(safe-area-inset-bottom, 0px))" }}>
        <h2 className="text-xl font-black">Leave the exam?</h2><p className="font-semibold text-muted">Your paper is marked now and you see your score.</p>
        <button type="button" className="btn btn-gold w-full" disabled={busy} onClick={() => { setLeaving(false); void submit(); }}>Leave and see my score</button>
        <button type="button" className="w-full min-h-11 font-black text-muted" onClick={() => setLeaving(false)}>Keep going</button></div></div>}
    </div></div>);
}
