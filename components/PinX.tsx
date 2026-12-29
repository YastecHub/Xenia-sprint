"use client";
import { useEffect } from "react";

/** Keeps the screen from staying shifted sideways: any horizontal scroll of the page or the top bar is put back to zero. */
export function PinX() {
  useEffect(() => {
    const fix = () => {
      for (const el of [document.scrollingElement, document.body, document.querySelector("header.topbar-flat")]) if (el && el.scrollLeft) el.scrollLeft = 0;
    };
    fix();
    const t = setTimeout(fix, 600);
    window.addEventListener("pageshow", fix); document.addEventListener("visibilitychange", fix); document.addEventListener("scroll", fix, { passive: true, capture: true });
    return () => { clearTimeout(t); window.removeEventListener("pageshow", fix); document.removeEventListener("visibilitychange", fix); document.removeEventListener("scroll", fix, { capture: true }); };
  }, []);
  return null;
}
