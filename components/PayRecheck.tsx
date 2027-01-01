"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { shouldRecheck } from "@/lib/payMark";

/** When the app is opened or comes back to the front, unfinished purchases are checked again, so a paid one is never stuck. Often for two days after a payment was started here, otherwise twice a day.
 *  `due`: a plan has just ended and a saved card should renew it, so always check. */
export function PayRecheck({ due = false }: { due?: boolean }) {
  const router = useRouter();
  useEffect(() => {
    let ranAt = 0;   // coming back from a payment checks again, but not more than once in 30 seconds
    const go = () => { if (document.visibilityState !== "visible" || Date.now() - ranAt < 30_000 || (!due && !shouldRecheck())) return; ranAt = Date.now();
      fetch("/api/pay/recheck", { method: "POST" }).then((r) => r.json()).then((j: { credited?: number }) => { if (j?.credited) { window.dispatchEvent(new Event("xs-wallet")); router.refresh(); } }).catch(() => {}); };
    go(); document.addEventListener("visibilitychange", go);
    const every = setInterval(go, 600_000);
    return () => { clearInterval(every); document.removeEventListener("visibilitychange", go); };
  }, [router, due]);
  return null;
}
