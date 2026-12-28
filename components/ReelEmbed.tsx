"use client";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

let adminP: Promise<boolean> | null = null;
const isAdmin = () => (adminP ??= Promise.resolve(supabaseBrowser().rpc("am_super_admin")).then((r) => r.data === true).catch(() => false));

/** A short Instagram reel between sections. It loads only when tapped, so reading stays fast and nothing is sent to Instagram until the learner chooses to watch. */
export function ReelEmbed({ id, title, adminOnly = false }: { id: string; title?: string; adminOnly?: boolean }) {
  const [on, setOn] = useState(false);
  const [ok, setOk] = useState(!adminOnly);
  useEffect(() => { if (!adminOnly) return; let live = true; void isAdmin().then((a) => { if (live) setOk(a); }); return () => { live = false; }; }, [adminOnly]);
  if (!ok) return null;
  return (<figure className="reel">
    {adminOnly && <figcaption className="reel-admin">Only you can see this</figcaption>}
    {on
      ? <iframe src={`https://www.instagram.com/reel/${id}/embed`} title={title || "Short video"} loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
      : <button type="button" className="reel-play" onClick={() => setOn(true)} aria-label={`Watch the short video${title ? `: ${title}` : ""}`}>
          <span className="reel-icon" aria-hidden><svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg></span>
          <span className="reel-text"><b>{title || "Watch the short video"}</b><small>Tap to play. Needs internet.</small></span>
        </button>}
  </figure>);
}
