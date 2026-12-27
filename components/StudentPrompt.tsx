"use client";
import { useState } from "react";
import { createPortal } from "react-dom";
import { StudentFields } from "@/components/StudentFields";

/** Admin preview of the level questions. Students are not asked yet, and nothing here is saved. */
export function StudentPreview() {
  const [open, setOpen] = useState(false); const [v, setV] = useState({ level: "", matric: "", year: "" });
  return (<>
    <button type="button" className="adm-btn" onClick={() => setOpen(true)}>See the pop-up</button>
    {open && createPortal(<div className="confirm-back" role="dialog" aria-modal="true" aria-label="Preview of the level pop-up">
      <div className="confirm-sheet" style={{ justifyItems: "stretch", textAlign: "left" }}>
        <h2 className="text-2xl text-center">What level are you in?</h2>
        <p className="text-center font-semibold text-muted text-sm">Preview only. Students do not see this and nothing is saved.</p>
        <StudentFields value={v} onChange={setV} />
        <button type="button" onClick={() => setOpen(false)} className="btn btn-gold w-full !min-h-14">Close preview</button>
      </div></div>, document.body)}
  </>);
}
