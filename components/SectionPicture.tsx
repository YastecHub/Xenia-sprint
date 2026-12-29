"use client";
import { useMemo } from "react";
import { artOf, heroIcon } from "@/lib/sectionPicture";

/** A drawing from public/pic, painted in the current text colour. */
export function Pic({ name, color }: { name: string; color?: string }) {
  const url = `url(/pic/${name}.svg)`;
  return <span className="pic" aria-hidden style={{ WebkitMaskImage: url, maskImage: url, ...(color ? { color } : {}) }} />;
}

/** A bright colour for each drawing: what it shows decides where it can (blood is red), otherwise the name picks one. */
const TINTS: [RegExp, string][] = [[/blood|drop|heart|muscle|vessel/i, "#F0323C"], [/water|kidney|wave|lung|air/i, "#1CA7EC"], [/leaf|plant|tree|seed/i, "#3DAE2B"], [/brain|nerve|neuron/i, "#D6489B"], [/bone|tooth|skull/i, "#E08A00"], [/atom|bolt|energy|magnet/i, "#7C4DFF"]];
const BRIGHT = ["#F0323C", "#FF8A00", "#1CA7EC", "#3DAE2B", "#7C4DFF", "#D6489B", "#00A896"];
const tint = (name: string) => TINTS.find(([r]) => r.test(name))?.[1] ?? BRIGHT[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % BRIGHT.length];

/** Small preview on a closed section: its artwork when there is some, else its main drawing. */
export function SectionThumb({ title, topic = "", body, n, done }: { title: string; topic?: string; body: string; n: number; done: boolean }) {
  const art = artOf(body);
  const icon = useMemo(() => heroIcon(title, body, topic), [title, body, topic]);
  return (<span className={`sthumb ${art ? "art" : ""}`}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    {art ? <img src={art} alt="" loading="lazy" decoding="async" /> : <Pic name={icon} color={tint(icon)} />}
    <b className={done ? "done" : ""}>{done ? "✓" : n}</b>
  </span>);
}
