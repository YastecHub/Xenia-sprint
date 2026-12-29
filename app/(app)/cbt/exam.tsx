"use client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { showXp } from "@/lib/xpToast";

type Mod = { id: string; code: string; title: string; cover: string };
type Q = { id: string; stem: string; options: { id: string; text: string }[] };
type Mark = { id: string; correct: string; why: string | null };
const SIZES = [20, 40, 60];
/* Calculation papers (physics, maths) get one minute a question plus five; the rest get 45 seconds a question. */
const seconds = (n: number, code: string) => /^(PHY|MTH)\b/i.test(code) ? (n + 5) * 60 : n * 45;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** A timed paper like the school's computer test: move between questions freely, submit once, then review. */
type Hist = { m: string; n: number; g: number; at: string; topics: { t: string; g: number; n: number }[] };
const pc = (g: number, n: number) => (n ? Math.round((g / n) * 100) : 0);
const tone = (v: number) => (v >= 70 ? "#58CC02" : v >= 50 ? "#FFC800" : "#FF4B4B");
const when = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

/** What the learner's past mock exams say: scores over time, and which topics are strong or weak. */
function Progress({ history, modules, mod }: { history: Hist[]; modules: Mod[]; mod: string }) {
  const mine = history.filter((h) => h.m === mod); // newest first
  const name = modules.find((m) => m.id === mod);
  if (!history.length) return (<div className="rounded-3xl border-2 border-line bg-snow p-5 text-center space-y-1"><p className="font-black">Your progress shows up here</p><p className="text-sm font-semibold text-muted">Finish a mock exam and you will see your scores over time, the topics you are strong in and the ones to work on.</p></div>);
  const rows = (list: Hist[]) => { const tot = list.reduce((a, h) => a + h.n, 0), good = list.reduce((a, h) => a + h.g, 0); return { tot, good, avg: pc(good, tot), best: Math.max(0, ...list.map((h) => pc(h.g, h.n))) }; };
  const per = modules.map((m) => { const l = history.filter((h) => h.m === m.id); return { m, k: l.length, ...rows(l) }; }).filter((x) => x.k > 0);
  const topic = new Map<string, { g: number; n: number }>(); for (const h of mine) for (const t of h.topics) { const c = topic.get(t.t) ?? { g: 0, n: 0 }; c.g += t.g; c.n += t.n; topic.set(t.t, c); }
  const ts = [...topic.entries()].map(([t, v]) => ({ t, v: pc(v.g, v.n), n: v.n })).filter((x) => x.n >= 2).sort((a, b) => b.v - a.v);
  const strong = ts.filter((x) => x.v >= 60).slice(0, 3), weak = [...ts].reverse().filter((x) => x.v < 70 && !strong.includes(x)).slice(0, 3);
  const r = rows(mine); const series = mine.slice(0, 8).reverse();
  const Bars = ({ list, c }: { list: { t: string; v: number }[]; c: string }) => (<ul className="space-y-2.5">{list.map((x) => (<li key={x.t}><div className="flex items-baseline justify-between gap-3 text-sm font-black"><span className="truncate">{x.t}</span><span style={{ color: c }}>{x.v}%</span></div><div className="mt-1 h-2.5 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full" style={{ width: `${Math.max(4, x.v)}%`, background: c }} /></div></li>))}</ul>);
  return (<div className="space-y-3">
    <p className="px-1 text-sm font-black uppercase tracking-wide text-muted">Your progress{name ? ` in ${name.code || name.title}` : ""}</p>
    {mine.length > 0 ? <>
      <div className="grid grid-cols-3 gap-2.5">{[["Exams", String(mine.length)], ["Average", `${r.avg}%`], ["Best", `${r.best}%`]].map(([a, b]) => (<div key={a} className="rounded-2xl border-2 border-b-4 border-line bg-paper px-2 py-3 text-center"><span className="block text-2xl font-black leading-none">{b}</span><span className="mt-1 block text-xs font-black text-muted">{a}</span></div>))}</div>
      <div className="rounded-3xl border-2 border-line bg-paper p-4"><p className="mb-3 text-sm font-black">Last {series.length} score{series.length === 1 ? "" : "s"}</p>
        <div className="flex h-28 items-end gap-2">{series.map((h, i) => { const v = pc(h.g, h.n); return (<div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1"><span className="text-[11px] font-black">{v}</span><div className="w-full rounded-t-lg" style={{ height: `${Math.max(6, v)}%`, background: tone(v) }} /><span className="text-[10px] font-bold text-muted">{when(h.at)}</span></div>); })}</div></div>
      {(strong.length > 0 || weak.length > 0) && <div className="grid gap-3">
        {strong.length > 0 && <div className="rounded-3xl border-2 border-line bg-paper p-4"><p className="mb-3 text-sm font-black" style={{ color: "#46a302" }}>Strongest topics</p><Bars list={strong} c="#58CC02" /></div>}
        {weak.length > 0 && <div className="rounded-3xl border-2 border-line bg-paper p-4"><p className="mb-3 text-sm font-black" style={{ color: "#e03c3c" }}>Needs more work</p><Bars list={weak} c="#FF4B4B" /></div>}
      </div>}
    </> : <div className="rounded-3xl border-2 border-line bg-snow p-4 text-center text-sm font-bold text-muted">No exams in this course yet. Take one to see your scores and topics here.</div>}
    {per.length > 1 && <div className="rounded-3xl border-2 border-line bg-paper p-4"><p className="mb-3 text-sm font-black">All your courses</p><Bars list={per.map((x) => ({ t: `${x.m.code || x.m.title} (${x.k})`, v: x.avg }))} c="#1CB0F6" /></div>}
    <div className="rounded-3xl border-2 border-line bg-paper p-2"><p className="px-2 pb-1 pt-2 text-sm font-black">Recent exams</p><ul>{history.slice(0, 5).map((h, i) => { const m = modules.find((x) => x.id === h.m); const v = pc(h.g, h.n); return (<li key={i} className="flex items-center gap-3 px-2 py-2.5" style={i ? { borderTop: "2px solid var(--color-line)" } : undefined}><span className="min-w-0 flex-1"><span className="block truncate font-black">{m?.title ?? "Course"}</span><span className="block text-xs font-semibold text-muted">{when(h.at)} · {h.n} questions</span></span><span className="shrink-0 font-black" style={{ color: tone(v) }}>{h.g}/{h.n} · {v}%</span></li>); })}</ul></div>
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
  const chosen = modules.find((m) => m.id === mod);
  useEffect(() => {
    if (!picking) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setPicking(false); };
    document.addEventListener("keydown", esc); document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", esc); document.body.style.overflow = ""; };
  }, [picking]);

  const start = async () => {
    setBusy(true); setError("");
    const { data, error: e } = await supabaseBrowser().rpc("cbt_paper", { p_module: mod, p_count: size });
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
    const answers = Object.fromEntries(paper.map((q) => [q.id, picked[q.id] ?? ""]));
    const { data, error: e } = await supabaseBrowser().rpc("cbt_mark", { p_module: mod, p_answers: answers });
    setBusy(false);
    if (e) { setError("Your paper could not be marked. Check your network and submit again."); return; }
    const marked = (data as Mark[] | null) ?? [];
    setMarks(new Map(marked.map((m) => [m.id, m])));
    const good = marked.filter((m) => picked[m.id] === m.correct).length;
    void supabaseBrowser().rpc("cbt_record", { p_module: mod, p_answers: answers, p_secs: Math.max(0, seconds(paper.length, chosen?.code ?? "") - left) });
    void supabaseBrowser().rpc("award_exam", { p_module: mod, p_n: paper.length, p_good: good }).then((r) => { if (typeof r.data === "number" && r.data > 0) showXp(r.data, "Mock exam finished"); });
    window.scrollTo({ top: 0 });
  }, [paper, picked, mod, left, chosen]);
  const send = useRef(submit);
  useEffect(() => { send.current = submit; }, [submit]);
  const running = !!paper && !marks;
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
          <ul className="min-h-0 space-y-2.5 overflow-y-auto">{modules.map((m) => { const on = m.id === mod; return (
            <li key={m.id}><button type="button" aria-pressed={on} onClick={() => { setMod(m.id); setPicking(false); setError(""); }} className="flex w-full items-center gap-3 rounded-2xl border-2 border-b-4 p-2.5 text-left" style={{ borderColor: on ? "#FFC800" : "var(--color-line)", background: on ? "color-mix(in srgb, #FFC800 14%, var(--color-paper))" : "var(--color-paper)" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.cover} alt="" className="size-16 shrink-0 rounded-xl object-cover" />
              <span className="min-w-0 flex-1"><span className="block font-black leading-tight">{m.title}</span><span className="block text-xs font-semibold text-muted">{m.code}</span></span>
            </button></li>); })}</ul>
        </div>
      </div>}
    </div>);

  if (marks) {
    const score = paper.filter((q) => picked[q.id] && marks.get(q.id)?.correct === picked[q.id]).length;
    return (
      <div className="max-w-xl mx-auto space-y-3">
        <div className="card text-center space-y-2"><h1 className="text-3xl">{score} of {paper.length}</h1><p className="font-bold text-muted">{Math.round((score / paper.length) * 100)}%</p>
          <button type="button" className="btn btn-gold w-full" onClick={() => { setPaper(null); setMarks(null); router.refresh(); }}>Take another</button></div>
        {paper.map((q, i) => { const m = marks.get(q.id), mine = picked[q.id]; return (
          <div key={q.id} className="card space-y-2"><p className="font-black">{i + 1}. {q.stem}</p>
            {q.options.filter((o) => o.id === m?.correct || o.id === mine).map((o) => (
              <p key={o.id} className={`rounded-xl px-3 py-2 text-sm font-bold ${o.id === m?.correct ? "bg-ok-soft text-ok" : "bg-bad-soft text-bad-dark"}`}>{o.id === m?.correct ? "Correct answer: " : "Your answer: "}{o.text}</p>))}
            {!mine && <p className="text-sm font-bold text-muted">You did not answer this one.</p>}
            {m?.why && <p className="text-sm font-semibold text-muted">{m.why}</p>}
          </div>); })}
      </div>);
  }

  const q = paper[at], answered = paper.filter((x) => picked[x.id]).length;
  return (
    <div className="max-w-xl mx-auto space-y-4">
      <div className="flex items-center justify-between font-black"><span>Question {at + 1} of {paper.length}</span><span className={`sec-chip ${left < 60 ? "!bg-bad-soft !text-bad-dark" : ""}`} role="timer">{clock(left)}</span></div>
      <h1 className="text-xl leading-snug">{q.stem}</h1>
      <div className="space-y-2" role="radiogroup" aria-label="Answers">
        {q.options.map((o) => <button key={o.id} type="button" role="radio" aria-checked={picked[q.id] === o.id} onClick={() => setPicked((p) => ({ ...p, [q.id]: o.id }))}
          className={`w-full text-left rounded-2xl border-2 border-b-4 p-4 font-bold ${picked[q.id] === o.id ? "border-info bg-info-soft" : "border-line"}`}>{o.text}</button>)}
      </div>
      <div className="flex gap-2"><button type="button" className="btn flex-1" disabled={at === 0} onClick={() => setAt(at - 1)}>Back</button>
        <button type="button" className="btn flex-1" disabled={at === paper.length - 1} onClick={() => setAt(at + 1)}>Next</button></div>
      <div className="grid grid-cols-8 gap-1.5" aria-label="Jump to question">
        {paper.map((x, i) => <button key={x.id} type="button" aria-label={`Question ${i + 1}${picked[x.id] ? ", answered" : ""}`} aria-current={i === at} onClick={() => setAt(i)}
          className={`h-9 rounded-lg border-2 text-xs font-black ${i === at ? "border-info" : "border-line"} ${picked[x.id] ? "bg-info-soft" : ""}`}>{i + 1}</button>)}
      </div>
      {error && <p role="alert" className="font-bold text-bad">{error}</p>}
      <button type="button" className="btn btn-gold w-full" disabled={busy} onClick={() => { if (answered === paper.length || window.confirm(`You have answered ${answered} of ${paper.length}. Submit anyway?`)) void submit(); }}>{busy ? "Marking" : "Submit exam"}</button>
    </div>);
}
