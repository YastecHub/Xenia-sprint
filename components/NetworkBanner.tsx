"use client";
import { useEffect, useRef, useState } from "react";

/** The network bar: it slides in at the top and pushes the page down, red while there is no network, green when it is back.
    Nothing else changes, so a lesson or an exam carries on where it was. */
export default function NetworkBanner() {
  const [state, setState] = useState<"ok" | "off" | "back">("ok");
  const wanted = useRef("");

  useEffect(() => {
    let hide: ReturnType<typeof setTimeout> | undefined, poll: ReturnType<typeof setInterval> | undefined, down = false;
    const off = () => {
      down = true; clearTimeout(hide); setState("off");
      // The phone can say it is online when nothing gets through, so ask the server now and then until it answers.
      poll ??= setInterval(() => { if (navigator.onLine) fetch("/icons/icon-192.png", { method: "HEAD", cache: "no-store" }).then(on).catch(() => {}); }, 5000);
    };
    const on = () => {
      if (!down) return;
      down = false; clearInterval(poll); poll = undefined; setState("back");
      window.dispatchEvent(new Event("xs-back"));
      hide = setTimeout(() => {
        setState("ok");
        // Finish the page change the learner asked for while offline, unless an exam is on screen.
        const url = wanted.current; wanted.current = "";
        if (url && !document.documentElement.hasAttribute("data-exam")) location.assign(url);
      }, 2000);
    };
    // A tap on a link while offline keeps the learner where they are. Saved library pages still open.
    const click = (e: MouseEvent) => {
      if (navigator.onLine) return;
      const a = (e.target as HTMLElement).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.origin !== location.origin || a.pathname === location.pathname || /^\/(library|view)(\/|$)/.test(a.pathname)) return;
      e.preventDefault(); e.stopPropagation(); off();
    };
    const msg = (e: MessageEvent) => { if (e.data?.type === "xs-offline") { wanted.current = String(e.data.url ?? ""); off(); } };
    if (!navigator.onLine) off();
    window.addEventListener("offline", off); window.addEventListener("online", on); document.addEventListener("click", click, true);
    navigator.serviceWorker?.addEventListener("message", msg); navigator.serviceWorker?.startMessages?.();
    return () => {
      clearTimeout(hide); clearInterval(poll);
      window.removeEventListener("offline", off); window.removeEventListener("online", on); document.removeEventListener("click", click, true);
      navigator.serviceWorker?.removeEventListener("message", msg);
    };
  }, []);

  useEffect(() => { document.documentElement.toggleAttribute("data-net", state !== "ok"); }, [state]);

  return (
    <div role="status" aria-live="polite" className={`net-bar${state === "ok" ? "" : " on"}${state === "back" ? " back" : ""}`}>
      {state === "off" ? "No network" : state === "back" ? "Back online" : ""}
    </div>
  );
}
