"use client";
import { useMemo, useState } from "react";
import { sectionMap } from "@/lib/sectionMap";

const COLORS = ["#1CB0F6", "#CE82FF", "#FF9600", "#00B894", "#FF4B4B", "#4C6EF5", "#FF6FB5", "#B98900"];
const Chev = ({ up }: { up: boolean }) => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ transform: up ? "rotate(180deg)" : undefined, transition: "transform .2s" }}><path d="m6 9 6 6 6-6" /></svg>);

/** The picture of a section: where it sits in the lesson, then its ideas as colour-coded groups you can open and close. */
export function SectionMap({ title, body, before, next }: { title: string; body: string; before?: string; next?: string }) {
  const groups = useMemo(() => sectionMap(body), [body]);
  const [open, setOpen] = useState<number[]>([0]);
  const [full, setFull] = useState<string[]>([]);
  const flip = <T,>(a: T[], v: T) => (a.includes(v) ? a.filter((x) => x !== v) : [...a, v]);
  const all = open.length === groups.length;
  return (
    <figure className="smap" aria-label={`Picture of ${title}`}>
      <ol className="smap-steps">
        <li><i aria-hidden /><small>Before</small><span>{before ?? "Start of the lesson"}</span></li>
        <li className="now"><i aria-hidden /><small>You are here</small><span>{title}</span></li>
        <li><i aria-hidden /><small>Next</small><span>{next ?? "Check yourself"}</span></li>
      </ol>
      {groups.length > 0 && <>
        <div className="smap-bar"><b>In this section</b>{groups.length > 1 && <button type="button" onClick={() => setOpen(all ? [] : groups.map((_, i) => i))}>{all ? "Close all" : "Open all"}</button>}</div>
        {groups.map((g, i) => {
          const on = open.includes(i);
          return (
            <section key={i} className={`smap-branch ${on ? "open" : ""}`} style={{ ["--c" as string]: COLORS[i % COLORS.length] }}>
              <button type="button" className="smap-head" aria-expanded={on} onClick={() => setOpen((o) => flip(o, i))}>
                <b>{i + 1}</b><span>{g.title}</span><em>{g.items.length + g.more}</em><Chev up={on} />
              </button>
              {on && <ul className={g.ordered ? "smap-parts flow" : "smap-parts"}>
                {g.items.map((x, k) => {
                  const key = `${i}-${k}`, long = x.note.length > 90, ex = full.includes(key);
                  return (<li key={k}>
                    {long ? <button type="button" className="smap-item" aria-expanded={ex} onClick={() => setFull((f) => flip(f, key))}>
                      <strong>{x.label}</strong><span className={ex ? "" : "clamp"}>{x.note}</span><small>{ex ? "Show less" : "Read more"}</small></button>
                      : <div className="smap-item"><strong>{x.label}</strong>{x.note && <span>{x.note}</span>}</div>}
                  </li>);
                })}
                {g.more > 0 && <li className="more">+{g.more} more in the notes below</li>}
              </ul>}
            </section>
          );
        })}
      </>}
    </figure>
  );
}
