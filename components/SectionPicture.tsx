"use client";
import { useMemo } from "react";
import { artOf, heroIcon } from "@/lib/sectionPicture";

/** A drawing from public/pic, painted in the current text colour. */
export function Pic({ name }: { name: string }) {
  const url = `url(/pic/${name}.svg)`;
  return <span className="pic" aria-hidden style={{ WebkitMaskImage: url, maskImage: url }} />;
}

/** Small preview on a closed section: its artwork when there is some, else its main drawing. */
export function SectionThumb({ title, topic = "", body, n, done }: { title: string; topic?: string; body: string; n: number; done: boolean }) {
  const art = artOf(body);
  const icon = useMemo(() => heroIcon(title, body, topic), [title, body, topic]);
  return (<span className={`sthumb ${art ? "art" : ""}`}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    {art ? <img src={art} alt="" loading="lazy" decoding="async" /> : <Pic name={icon} />}
    <b className={done ? "done" : ""}>{done ? "✓" : n}</b>
  </span>);
}
