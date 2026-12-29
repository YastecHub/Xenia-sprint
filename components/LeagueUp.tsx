"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { LeagueShield } from "@/components/LeagueShield";
import { SceneBackdrop, Lineup } from "@/components/FinishScene";
import { LEAGUES } from "@/lib/league";
import { sfx } from "@/lib/sfx";
import { supabaseBrowser } from "@/lib/supabase/client";

/** Shown once when a player moves up into a new league. */
export function LeagueUp({ tier, onDone }: { tier: number; onDone: () => void }) {
  const l = LEAGUES[Math.max(0, Math.min(9, tier))];
  useEffect(() => { const t = setTimeout(() => sfx.fanfare(), 500); return () => clearTimeout(t); }, []);
  return createPortal(<SceneBackdrop kind="league" z={86}>
    <div className="relative flex-1 flex flex-col" role="status" aria-live="polite">
      <div className="flex-1 flex flex-col items-center justify-center gap-5 px-5 text-center">
        <span className="fs-chip">New league</span>
        <div className="fs-pop"><LeagueShield league={l} size={132} /></div>
        <div className="space-y-1">
          <h1 className="fs-title text-3xl">{l.name} League</h1>
          <p className="font-bold text-muted">You moved up. Keep earning XP every week to stay here.</p>
        </div>
        <Lineup kind="league" size={190} />
      </div>
      <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))] w-full max-w-md mx-auto">
        <button type="button" className="btn btn-theme w-full !min-h-14 !text-base" onClick={onDone}>CONTINUE</button>
      </div>
    </div>
  </SceneBackdrop>, document.body);
}

/** Mounted once in the app: the first time the tier is higher than last seen on this device, the promotion screen shows once. */
export function LeagueUpWatcher() {
  const [up, setUp] = useState<number | null>(null);
  const [tier, setTier] = useState<number | null>(null);
  useEffect(() => { let on = true; const t = setTimeout(() => { supabaseBrowser().rpc("league_me").then((r) => { const d = r.data as { tier?: number } | null; if (on && d && typeof d.tier === "number") setTier(d.tier); }); }, 2500); return () => { on = false; clearTimeout(t); }; }, []);
  useEffect(() => {
    if (tier == null) return;
    try {
      const k = "xs-league-tier"; const seen = localStorage.getItem(k);
      if (seen !== null && tier > Number(seen)) setUp(tier);
      if (seen === null || tier !== Number(seen)) localStorage.setItem(k, String(tier));
    } catch { /* storage unavailable */ }
  }, [tier]);
  return up !== null ? <LeagueUp tier={up} onDone={() => setUp(null)} /> : null;
}
