"use client";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { LessonComplete } from "@/components/LessonComplete";
import { UnlockScene } from "@/components/UnlockScene";
import { LeagueUp } from "@/components/LeagueUp";

/** Design gallery for the finish screens. Not available on the live site. */
function Gallery() {
  const [on, setOn] = useState(false); useEffect(() => setOn(true), []);
  const sp = useSearchParams(); const k = sp.get("k") ?? "complete";
  if (process.env.NODE_ENV === "production" || !on) return null;
  const done = () => {};
  if (k === "unlock") return <UnlockScene title="Electrolytes of the body fluids" href="#" backHref="#" label="Lesson 3 of 29" />;
  if (k === "league") return <LeagueUp tier={Number(sp.get("t") ?? 2)} onDone={done} />;
  const titles: Record<string, string> = { complete: "Lesson complete!", perfect: "Perfect score!", clinical: "Clinical level cleared!", test: "Test passed!", boss: "Boss defeated!" };
  return <LessonComplete title={titles[k] ?? "Lesson complete!"} kind={k as "complete"} xp={31} accuracy={k === "perfect" ? 100 : 85} seconds={k === "perfect" ? 312 : 185} course="Physiology" onClaim={done} />;
}
export default function Page() { return <Suspense fallback={null}><Gallery /></Suspense>; }
