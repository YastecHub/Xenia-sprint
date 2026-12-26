"use client";
import { useState } from "react";
import { cleanupQuestionsAction } from "./cleanup-actions";

export function CleanupRepeats({ total }: { total: number }) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const run = async (undo: boolean) => {
    if (!window.confirm(undo ? "Bring the archived questions back?" : `Archive ${total.toLocaleString("en-NG")} repeated or off-topic questions? You can undo this.`)) return;
    setBusy(true); let at: number | null = 0, done = 0;
    while (at !== null) {
      const r: { next: number | null; changed: number; error?: string } = await cleanupQuestionsAction(at, undo).catch(() => ({ next: null, changed: 0, error: "The connection dropped. Press the button again to carry on." }));
      done += r.changed;
      if (r.error) { setNote(`${done.toLocaleString("en-NG")} done, then: ${r.error}`); setBusy(false); return; }
      at = r.next; setNote(`${done.toLocaleString("en-NG")} ${undo ? "brought back" : "archived"}${at === null ? ". Finished." : ". Keep this page open."}`);
    }
    setBusy(false);
  };
  return (<section className="rounded-2xl border-2 border-gold p-4 space-y-2">
    <h2 className="font-black">Repeated and off-topic questions</h2>
    <p className="text-sm font-semibold text-muted">{total.toLocaleString("en-NG")} questions ask a fact that is already asked, or were not taught in their lesson.</p>
    <div className="flex gap-2"><button type="button" disabled={busy} onClick={() => run(false)} className="btn btn-gold">{busy ? "Working" : "Archive them"}</button>
      <button type="button" disabled={busy} onClick={() => run(true)} className="btn">Undo</button></div>
    {note && <p role="status" className="text-sm font-black">{note}</p>}
  </section>);
}
