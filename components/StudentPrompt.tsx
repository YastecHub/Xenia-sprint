"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { supabaseBrowser } from "@/lib/supabase/client";
import { StudentFields, studentReady } from "@/components/StudentFields";

/** Asks learners who joined before we collected levels. "Later" hides it until the next visit. */
export function StudentPrompt() {
  const [open, setOpen] = useState(false); const [v, setV] = useState({ level: "", matric: "", year: "" });
  const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  useEffect(() => {
    try { if (sessionStorage.getItem("xs-student-later")) return; } catch { /* ignore */ }
    const t = setTimeout(() => { supabaseBrowser().rpc("my_student_record").then(({ data, error }) => { if (!error && !data) setOpen(true); }); }, 2500);
    return () => clearTimeout(t);
  }, []);
  if (!open) return null;
  const save = async () => {
    setBusy(true); setErr("");
    const { data, error } = await supabaseBrowser().rpc("save_student_record", { p_level: v.level, p_matric: v.matric, p_year: v.year ? Number(v.year) : null });
    setBusy(false);
    if (!error && data === "ok") setOpen(false); else setErr(error ? "That could not be saved. Please try again." : String(data));
  };
  return createPortal(<div className="confirm-back" role="dialog" aria-modal="true" aria-label="Your level">
    <div className="confirm-sheet" style={{ justifyItems: "stretch", textAlign: "left" }}>
      <h2 className="text-2xl text-center">What level are you in?</h2>
      <p className="text-center font-semibold text-muted text-sm">Each level has its own leaderboard.</p>
      <StudentFields value={v} onChange={setV} />
      {err && <p role="alert" className="font-bold text-bad text-center">{err}</p>}
      <button type="button" disabled={busy || !studentReady(v)} onClick={save} className="btn btn-gold w-full !min-h-14">{busy ? "Saving" : "Save"}</button>
      <button type="button" onClick={() => { try { sessionStorage.setItem("xs-student-later", "1"); } catch { /* ignore */ } setOpen(false); }} className="w-full min-h-11 font-black text-muted">Later</button>
    </div></div>, document.body);
}
