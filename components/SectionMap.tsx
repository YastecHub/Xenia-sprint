"use client";
import { useMemo } from "react";
import { sectionMap, clip } from "@/lib/sectionMap";

const COLORS = ["#1CB0F6", "#CE82FF", "#FF9600", "#00B894", "#FF4B4B", "#4C6EF5", "#FF6FB5", "#B98900"];

/** The picture of a section: where it sits in the lesson, then its ideas as colour-coded, labelled branches. */
export function SectionMap({ title, body, before, next }: { title: string; body: string; before?: string; next?: string }) {
  const groups = useMemo(() => sectionMap(body), [body]);
  return (
    <figure className="smap" aria-label={`Picture of ${title}`}>
      <ol className="smap-path">
        <li><small>Before</small><span>{before ?? "Start of the lesson"}</span></li>
        <li className="now"><small>Now</small><span>{title}</span></li>
        <li><small>Next</small><span>{next ?? "Check yourself"}</span></li>
      </ol>
      {groups.length > 0 && <>
        <div className="smap-root">{title}</div>
        {groups.length > 1 && <ul className="smap-key">{groups.map((g, i) => <li key={i} style={{ ["--c" as string]: COLORS[i % COLORS.length] }}>{g.title}</li>)}</ul>}
        {groups.map((g, i) => (
          <div key={i} className="smap-branch" style={{ ["--c" as string]: COLORS[i % COLORS.length] }}>
            <div className="smap-head"><b>{i + 1}</b>{g.title}</div>
            <ul className={g.ordered ? "smap-parts flow" : "smap-parts"}>
              {g.items.map((x, k) => <li key={k}><strong>{x.label}</strong>{x.note && <span>{clip(x.note, 120)}</span>}</li>)}
              {g.more > 0 && <li className="more">+{g.more} more in the notes below</li>}
            </ul>
          </div>
        ))}
      </>}
    </figure>
  );
}
