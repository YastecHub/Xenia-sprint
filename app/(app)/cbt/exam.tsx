"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

type Mod = { id: string; code: string; title: string };
type Q = { id: string; stem: string; options: { id: string; text: string }[] };
type Mark = { id: string; correct: string; why: string | null };
const SIZES = [20, 40, 60];
const PER_QUESTION = 45;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** A timed paper like the school's computer test: move between questions freely, submit once, then review. */
export function Exam({ modules }: { modules: Mod[] }) {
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

  const start = async () => {
    setBusy(true); setError("");
    const { data, error: e } = await supabaseBrowser().rpc("cbt_paper", { p_module: mod, p_count: size });
    setBusy(false);
    const qs = (data as Q[] | null) ?? [];
    if (e || !qs.length) { setError(e ? "The exam could not be loaded. Please try again." : "There are no questions for this course yet."); return; }
    ends.current = Date.now() + qs.length * PER_QUESTION * 1000;
    setPaper(qs); setAt(0); setPicked({}); setMarks(null); setLeft(qs.length * PER_QUESTION);
    window.scrollTo({ top: 0 });
  };
  const submit = useCallback(async () => {
    if (!paper) return;
    setBusy(true); setError("");
    const answers = Object.fromEntries(paper.map((q) => [q.id, picked[q.id] ?? ""]));
    const { data, error: e } = await supabaseBrowser().rpc("cbt_mark", { p_module: mod, p_answers: answers });
    setBusy(false);
    if (e) { setError("Your paper could not be marked. Check your network and submit again."); return; }
    setMarks(new Map(((data as Mark[] | null) ?? []).map((m) => [m.id, m])));
    window.scrollTo({ top: 0 });
  }, [paper, picked, mod]);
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
      <div><h1 className="text-2xl">CBT mock exam</h1><p className="text-sm text-muted">A timed test from one course. You see your score and the answers at the end.</p></div>
      {!modules.length ? <p className="card text-center font-bold text-muted">Enrol in a subject to take a mock exam.</p> : <div className="card space-y-3">
        <label className="block font-black">Course
          <select className="input mt-1" value={mod} onChange={(e) => setMod(e.target.value)}>{modules.map((m) => <option key={m.id} value={m.id}>{m.code ? `${m.code}: ` : ""}{m.title}</option>)}</select></label>
        <div className="seg" role="radiogroup" aria-label="Number of questions">{SIZES.map((n) => <button key={n} type="button" role="radio" aria-checked={size === n} className={size === n ? "on" : ""} onClick={() => setSize(n)}>{n}</button>)}</div>
        <p className="text-sm font-bold text-muted">Time: up to {clock(size * PER_QUESTION)}</p>
        {error && <p role="alert" className="font-bold text-bad">{error}</p>}
        <button type="button" className="btn btn-gold w-full" disabled={busy || !mod} onClick={start}>{busy ? "Setting your paper" : "Start exam"}</button>
      </div>}
    </div>);

  if (marks) {
    const score = paper.filter((q) => picked[q.id] && marks.get(q.id)?.correct === picked[q.id]).length;
    return (
      <div className="max-w-xl mx-auto space-y-3">
        <div className="card text-center space-y-2"><h1 className="text-3xl">{score} of {paper.length}</h1><p className="font-bold text-muted">{Math.round((score / paper.length) * 100)}%</p>
          <button type="button" className="btn btn-gold w-full" onClick={() => { setPaper(null); setMarks(null); }}>Take another</button></div>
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
