"use client";
import { useState } from "react";

/** A short Instagram reel between sections. It loads only when tapped, so reading stays fast and nothing is sent to Instagram until the learner chooses to watch. */
export function ReelEmbed({ id, title }: { id: string; title?: string }) {
  const [on, setOn] = useState(false);
  return (<figure className="reel">
    {on
      ? <iframe src={`https://www.instagram.com/reel/${id}/embed`} title={title || "Short video"} loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
      : <button type="button" className="reel-play" onClick={() => setOn(true)} aria-label={`Watch the short video${title ? `: ${title}` : ""}`}>
          <span className="reel-icon" aria-hidden><svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg></span>
          <span className="reel-text"><b>{title || "Watch the short video"}</b><small>Tap to play. Needs internet.</small></span>
        </button>}
  </figure>);
}
