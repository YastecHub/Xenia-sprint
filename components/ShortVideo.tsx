"use client";
import { useEffect, useRef, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

/* eslint-disable @typescript-eslint/no-explicit-any */
declare global { interface Window { YT?: any; onYouTubeIframeAPIReady?: () => void } }
let apiP: Promise<any> | null = null;
const loadApi = () => (apiP ??= new Promise((res) => {
  if (window.YT?.Player) return res(window.YT);
  const prev = window.onYouTubeIframeAPIReady;
  window.onYouTubeIframeAPIReady = () => { prev?.(); res(window.YT); };
  const s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; s.async = true; document.head.appendChild(s);
}));
let adminP: Promise<boolean> | null = null;
const isAdmin = () => (adminP ??= Promise.resolve(supabaseBrowser().rpc("am_super_admin")).then((r) => r.data === true).catch(() => false));
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** A YouTube Short between sections, with our own controls. Nothing loads from YouTube until it is tapped. */
export function ShortVideo({ id, title, adminOnly = false }: { id: string; title?: string; adminOnly?: boolean }) {
  const [ok, setOk] = useState(!adminOnly);
  const [on, setOn] = useState(false);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [muted, setMuted] = useState(false);
  const [cur, setCur] = useState(0);
  const [dur, setDur] = useState(0);
  const [failed, setFailed] = useState(false);
  const holder = useRef<HTMLDivElement>(null);
  const player = useRef<any>(null);
  useEffect(() => { if (!adminOnly) return; let live = true; void isAdmin().then((a) => { if (live) setOk(a); }); return () => { live = false; }; }, [adminOnly]);

  useEffect(() => {
    if (!on || !holder.current) return;
    let dead = false; let tick: ReturnType<typeof setInterval> | undefined;
    const mount = document.createElement("div"); holder.current.appendChild(mount);
    loadApi().then((YT) => {
      if (dead) return;
      player.current = new YT.Player(mount, {
        host: "https://www.youtube-nocookie.com", videoId: id, width: "100%", height: "100%",
        playerVars: { controls: 0, modestbranding: 1, rel: 0, playsinline: 1, fs: 0, iv_load_policy: 3, disablekb: 1, autoplay: 1, origin: location.origin },
        events: {
          onReady: (e: any) => { setReady(true); setDur(e.target.getDuration() || 0); try { e.target.playVideo(); } catch { /* needs a tap */ } },
          onStateChange: (e: any) => { const s = e.data; setPlaying(s === 1); setEnded(s === 0); if (s === 1) setDur(e.target.getDuration() || 0); },
          onError: () => setFailed(true),
        },
      });
      tick = setInterval(() => { try { const p = player.current; if (p?.getCurrentTime) setCur(p.getCurrentTime()); } catch { /* not ready */ } }, 250);
    }).catch(() => setFailed(true));
    return () => { dead = true; if (tick) clearInterval(tick); try { player.current?.destroy?.(); } catch { /* gone */ } player.current = null; };
  }, [on, id]);

  if (!ok) return null;
  const toggle = () => { const p = player.current; if (!p || !ready) return; if (ended) { p.seekTo(0, true); p.playVideo(); return; } playing ? p.pauseVideo() : p.playVideo(); };
  const seek = (v: number) => { const p = player.current; if (!p || !ready) return; p.seekTo(v, true); setCur(v); };
  const mute = () => { const p = player.current; if (!p || !ready) return; if (p.isMuted()) { p.unMute(); setMuted(false); } else { p.mute(); setMuted(true); } };
  return (<figure className="sv">
    {adminOnly && <figcaption className="reel-admin">Only you can see this</figcaption>}
    {!on
      ? <button type="button" className="reel-play" onClick={() => setOn(true)} aria-label={`Watch the short video${title ? `: ${title}` : ""}`}>
          <span className="reel-icon" aria-hidden><svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg></span>
          <span className="reel-text"><b>{title || "Watch the short video"}</b><small>A quick explainer. Tap to play. Needs internet.</small></span>
        </button>
      : failed
        ? <p className="sv-fail">This video could not be played. Check your connection.</p>
        : (<div className="sv-box">
            <div className="sv-stage"><div ref={holder} className="sv-frame" /><button type="button" className="sv-hit" onClick={toggle} aria-label={playing ? "Pause" : "Play"}>{!playing && ready && <span className="sv-big" aria-hidden><svg width="34" height="34" viewBox="0 0 24 24" fill="currentColor"><path d={ended ? "M12 5V2L7 6l5 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z" : "M8 5v14l11-7z"} /></svg></span>}</button></div>
            <div className="sv-bar">
              <button type="button" onClick={toggle} aria-label={playing ? "Pause" : "Play"} className="sv-btn"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d={playing ? "M6 5h4v14H6zM14 5h4v14h-4z" : "M8 5v14l11-7z"} /></svg></button>
              <input type="range" className="sv-range" min={0} max={dur || 1} step={0.1} value={Math.min(cur, dur || 1)} onChange={(e) => seek(Number(e.target.value))} aria-label="Seek" style={{ ["--p" as string]: `${dur ? (cur / dur) * 100 : 0}%` }} />
              <span className="sv-time">{mmss(cur)} / {mmss(dur)}</span>
              <button type="button" onClick={mute} aria-label={muted ? "Unmute" : "Mute"} className="sv-btn"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l5 4V5L7 9z" />{muted ? <path d="M16 9l5 5m0-5l-5 5" stroke="currentColor" strokeWidth="2" fill="none" /> : <path d="M15 9a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12" stroke="currentColor" strokeWidth="2" fill="none" />}</svg></button>
            </div>
          </div>)}
  </figure>);
}
