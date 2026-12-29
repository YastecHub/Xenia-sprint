"use client";
import { useEffect } from "react";

/**
 * Stops the whole screen zooming. iPhones ignore `user-scalable=no`, so the browser's own pinch is cancelled here.
 * The app's own zoom (pictures, slides, 3D models) still works: it reads the fingers itself.
 */
export default function NoPageZoom() {
  useEffect(() => {
    const stop = (e: Event) => { if (e.cancelable) e.preventDefault(); };
    const pinch = (e: TouchEvent) => { if (e.touches.length > 1) stop(e); };
    const o = { passive: false, capture: true } as const;
    document.addEventListener("gesturestart", stop, o);
    document.addEventListener("gesturechange", stop, o);
    document.addEventListener("touchmove", pinch, o);
    return () => {
      document.removeEventListener("gesturestart", stop, o);
      document.removeEventListener("gesturechange", stop, o);
      document.removeEventListener("touchmove", pinch, o);
    };
  }, []);
  return null;
}
