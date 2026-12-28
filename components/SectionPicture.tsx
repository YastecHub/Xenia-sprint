"use client";
import { useMemo, useState } from "react";
import { artOf, heroIcon, tiles } from "@/lib/sectionPicture";

const COLORS = ["#1CB0F6", "#CE82FF", "#FF9600", "#00B894", "#FF4B4B", "#4C6EF5"];

/** A drawing from public/pic, painted in the current text colour. */
export function Pic({ name }: { name: string }) {
  const url = `url(/pic/${name}.svg)`;
  return <span className="pic" aria-hidden style={{ WebkitMaskImage: url, maskImage: url }} />;
}

/** Small preview on a closed section: its artwork when there is some, else its main drawing. */
export function SectionThumb({ title, topic = "", body, color, n, done }: { title: string; topic?: string; body: string; color: string; n: number; done: boolean }) {
  const art = artOf(body);
  const icon = useMemo(() => heroIcon(title, body, topic), [title, body, topic]);
  return (<span className="sthumb" style={{ background: art ? "#fff" : color, borderColor: color }}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    {art ? <img src={art} alt="" loading="lazy" decoding="async" /> : <Pic name={icon} />}
    <b className={done ? "done" : ""}>{done ? "✓" : n}</b>
  </span>);
}

/** The picture shown before a section's words: one big drawing, then its ideas as small drawings. */
export function SectionPicture({ title, topic = "", body, color }: { title: string; topic?: string; body: string; color: string }) {
  const hero = useMemo(() => heroIcon(title, body, topic), [title, body, topic]);
  const parts = useMemo(() => tiles(body, hero), [body, hero]);
  const [sel, setSel] = useState<number | null>(null);
  const cur = sel != null ? parts[sel] : null;
  return (
    <figure className="spic" aria-label={`Picture of ${title}`} style={{ ["--c" as string]: color }}>
      <div className="spic-hero"><span><Pic name={hero} /></span></div>
      <figcaption>{title}</figcaption>
      {parts.length > 1 && <ul className="spic-grid">{parts.map((p, i) => (
        <li key={i} style={{ ["--c" as string]: COLORS[i % COLORS.length] }}>
          <button type="button" className={sel === i ? "on" : ""} aria-pressed={sel === i} onClick={() => setSel(sel === i ? null : i)}>
            <span className="spic-dot"><Pic name={p.icon} /><b>{i + 1}</b></span>
            <strong>{p.label}</strong>{p.value && <small>{p.value}</small>}
          </button>
        </li>))}</ul>}
      {cur && <div className="spic-detail" style={{ ["--c" as string]: COLORS[(sel ?? 0) % COLORS.length] }} role="status">
        <b>{sel! + 1}. {cur.label}</b>{(cur.detail || cur.value) && <p>{cur.detail || cur.value}</p>}
      </div>}
    </figure>
  );
}
