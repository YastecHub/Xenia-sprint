"use client";
import { useEffect, useState } from "react";
import { sectionTickAction } from "@/app/(app)/actions";
import { showXp } from "@/lib/xpToast";

/** Counts only while these notes are open on screen. Five minutes here counts as studying the section's notes. */
export function StudyTimer({ section }: { section: string }) {
  const [t, setT] = useState(0);
  useEffect(() => {
    const iv = setInterval(() => { if (document.visibilityState === "visible") setT((x) => x + 1); }, 1000);
    return () => clearInterval(iv);
  }, []);
  useEffect(() => {
    if (t === 0 || t % 60 !== 0) return;
    void sectionTickAction(section).then((x) => showXp(x, "Notes studied for 5 minutes"));
  }, [t, section]);
  const left = Math.max(0, 300 - t); const m = Math.floor(left / 60), sec = String(left % 60).padStart(2, "0");
  return <div className="rounded-xl bg-gold-soft px-3 py-2 text-center text-xs font-black text-gold-deep">{left > 0 ? `Keep these notes open for 5 minutes to count as studied: ${m}:${sec} left` : "Studied. Go back and tap finish on the section to get your +3 XP."}</div>;
}
