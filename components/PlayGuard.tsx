"use client";
import { useEffect } from "react";

const APP = "com.xeniasprint.app";

/** Keeps payment screens hidden for the Play Store app. The launch referrer alone is not enough:
 *  Android leaves it empty when the app's signature is not yet in assetlinks.json, so the phone is also asked whether the app is installed. */
export function PlayGuard() {
  useEffect(() => {
    const hide = () => { document.documentElement.dataset.play = "1"; try { sessionStorage.setItem("xs-play", "1"); } catch { /* private window */ } };
    try { if (sessionStorage.getItem("xs-play")) { hide(); return; } } catch { /* private window */ }
    const n = navigator as Navigator & { getInstalledRelatedApps?: () => Promise<{ id?: string }[]> };
    n.getInstalledRelatedApps?.().then((apps) => { if (apps.some((a) => a.id === APP)) hide(); }).catch(() => {});
  }, []);
  return null;
}
