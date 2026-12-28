"use client";
import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { Md } from "@/components/ui";
import { peekTermAction, type Peek } from "@/app/lesson/[id]/peek";

/** A key word in the notes. Tap it to read the section that teaches it, then close and carry on. */
export function TermLink({ id, children }: { id: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<Peek | null>(null);
  const [busy, start] = useTransition();
  const path = usePathname();
  const here = /^\/lesson\/([0-9a-f-]{36})/i.exec(path ?? "")?.[1];
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow; document.body.style.overflow = "hidden"; // the page behind stays put while the sheet scrolls
    return () => { document.body.style.overflow = prev; };
  }, [open]);
  const show = () => { setOpen(true); if (!data) start(async () => setData(await peekTermAction(id))); };
  return (<>
    <button type="button" className="term-link" onClick={show}>{children}</button>
    {open && typeof document !== "undefined" && createPortal(
      <div className="term-wrap" role="dialog" aria-modal="true" aria-label="Quick read" onClick={() => setOpen(false)}>
        <div className="term-sheet" onClick={(e) => e.stopPropagation()}>
          <span className="term-grab" aria-hidden />
          {!data || busy ? <p className="term-wait">Opening…</p> : data.ok ? (<>
            <div className="term-kicker">Quick read{data.lesson ? ` · ${data.lesson}` : ""}</div>
            <h3 className="term-title">{data.title}</h3>
            <div className="term-body"><Md text={data.text} /></div>
          </>) : <p className="term-wait">{data.reason === "locked" ? "This lesson is part of the full plan, so it is locked on your free plan." : "That part is not available to read yet. Carry on reading."}</p>}
          <div className="term-actions">
            <button type="button" className="btn btn-theme flex-1 !min-h-12" onClick={() => setOpen(false)}>Back to reading</button>
            {data?.ok && <Link className="btn flex-1 !min-h-12" href={`/lesson/${data.lessonId}${here ? `?ret=${here}` : ""}`}>Open the lesson</Link>}
          </div>
        </div>
      </div>, document.body)}
  </>);
}
