"use client";
import { useEffect, useRef, useState } from "react";

export type ChatLine = { id: number; by: string; name: string; text: string };
const QUICK = ["Ready up", "Start the game", "Give me a minute", "I am back"];
export const AFTER_QUICK = ["Good game", "Play again?", "Rematch", "Another game?", "Well played"];

/** Talk in the waiting room, so people can tell each other to get ready. */
export function LobbyChat({ lines, me, say, quick = QUICK, compact = false }: { lines: ChatLine[]; me: string; say: (t: string) => Promise<boolean>; quick?: string[]; compact?: boolean }) {
  const [t, setT] = useState(""); const [err, setErr] = useState("");
  // What you send shows at once; it is swapped for the saved line when that arrives.
  const [pending, setPending] = useState<{ key: number; after: number; text: string }[]>([]);
  const waiting = pending.filter((p) => !lines.some((l) => l.by === me && l.id > p.after && l.text === p.text));
  const shown: ChatLine[] = [...lines, ...waiting.map((p) => ({ id: -p.key, by: me, name: "", text: p.text }))];
  const box = useRef<HTMLUListElement>(null);
  const last = shown[shown.length - 1]?.id;
  useEffect(() => { const b = box.current; if (b) b.scrollTop = b.scrollHeight; }, [last]);
  const send = async (text: string) => {
    const v = text.trim(); if (!v) return; setErr("");
    const key = Date.now(); const after = lines[lines.length - 1]?.id ?? 0;
    setPending((p) => [...p, { key, after, text: v }]); if (t.trim() === v) setT("");
    if (!(await say(v))) { setPending((p) => p.filter((x) => x.key !== key)); setT(v); setErr("Not sent. Wait a few seconds and try again."); }
  };
  return (<section className={`lchat${compact ? " lchat-c" : ""}`} aria-label="Lobby chat">
    {!compact && <h2 className="lchat-h">Chat</h2>}
    <ul ref={box} className="lchat-list" aria-live="polite">
      {shown.length === 0 && <li className="lchat-empty">No messages yet. Say hello.</li>}
      {shown.map((l, i) => { const own = l.by === me; const first = shown[i - 1]?.by !== l.by; return (<li key={l.id} className={`lchat-row${own ? " own" : ""}${first ? " first" : ""}`}>
        {!own && first && <span className="lchat-name">{l.name}</span>}<span className="lchat-msg">{l.text}</span></li>); })}
    </ul>
    <div className="lchat-quick">{quick.map((q) => <button key={q} type="button" onClick={() => send(q)}>{q}</button>)}</div>
    <form className="lchat-form" onSubmit={(e) => { e.preventDefault(); void send(t); }}>
      <input aria-label="Message" placeholder="Message" maxLength={200} value={t} onChange={(e) => setT(e.target.value)} />
      <button type="submit" aria-label="Send" disabled={!t.trim()}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 19V5M5 12l7-7 7 7" /></svg></button></form>
    {err && <p role="alert" className="text-xs font-bold text-bad">{err}</p>}
  </section>);
}
