"use client";
import { useState, type ReactNode } from "react";

/** Library and Quiz in one place: the thumb slides and the panel changes in the same moment, and the address follows. */
export function LibraryShell({ initial, topLibrary, topQuiz, library, quiz }: { initial: "library" | "quiz"; topLibrary: ReactNode; topQuiz: ReactNode; library: ReactNode; quiz: ReactNode }) {
  const [tab, setTab] = useState<"library" | "quiz">(initial);
  const go = (t: "library" | "quiz") => { if (t === tab) return; setTab(t); try { history.replaceState(null, "", t === "quiz" ? "/library?tab=quiz" : "/library"); } catch { /* ignore */ } };
  return (<div className="space-y-3">
    {tab === "library" ? topLibrary : topQuiz}
    <div className="seg" role="tablist" aria-label="Library sections">
      {([["library", "Library"], ["quiz", "Quiz"]] as const).map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => go(k)}>{l}</button>)}
    </div>
    <div key={tab} className="tab-panel space-y-3">{tab === "library" ? library : quiz}</div>
  </div>);
}
