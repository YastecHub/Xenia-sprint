"use client";
import { useEffect } from "react";

/** Lets this one page be printed or saved as a PDF (the rest of the app cannot be). Lists are opened for the print and closed after. */
export function PrintReport() {
  useEffect(() => {
    const root = document.documentElement;
    let opened: HTMLDetailsElement[] = [];
    const before = () => { opened = Array.from(document.querySelectorAll<HTMLDetailsElement>("#report details:not([open])")); opened.forEach((d) => { d.open = true; }); };
    const after = () => { opened.forEach((d) => { d.open = false; }); opened = []; };
    root.dataset.report = "1";
    window.addEventListener("beforeprint", before); window.addEventListener("afterprint", after);
    return () => { delete root.dataset.report; window.removeEventListener("beforeprint", before); window.removeEventListener("afterprint", after); };
  }, []);
  return <button type="button" onClick={() => window.print()} className="btn btn-info print:hidden">Save as PDF</button>;
}
