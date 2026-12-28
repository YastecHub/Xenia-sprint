"use client";
import { useEffect, useRef, useState } from "react";

export type ChatLine = { id: number; by: string; name: string; text: string };
const QUICK = ["Ready up", "Start the game", "Give me a minute", "I am back"];
export const AFTER_QUICK = ["Good game", "Play again?", "Rematch", "Another game?", "Well played"];

/** Talk in the waiting room, so people can tell each other to get ready. */
export function LobbyChat({ lines, me, say, quick = QUICK }: { lines: ChatLine[]; me: string; say: (t: string) => Promise<boolean>; quick?: string[] }) {
  const [t, setT] = useState(""); const [err, setErr] = useState("");
  const box = useRef<HTMLUListElement>(null);
  const last = lines[lines.length - 1]?.id;
  useEffect(() => { const b = box.current; if (b) b.scrollTop = b.scrollHeight; }, [last]);
  const send = async (text: string) => { if (!text.trim()) return; setErr(""); if (await say(text)) setT(""); else setErr("Not sent. Wait a few seconds and try again."); };
  return (<section className="space-y-2 rounded-3xl border-2 border-line bg-paper p-3.5" aria-label="Lobby chat">
    <h2 className="text-sm font-black uppercase tracking-wide text-muted">Chat</h2>
    <ul ref={box} className="max-h-52 min-h-16 space-y-1.5 overflow-y-auto overscroll-contain" aria-live="polite">
      {lines.length === 0 && <li className="py-3 text-center text-sm font-bold text-muted">No messages yet.</li>}
      {lines.map((l) => <li key={l.id} className={`flex ${l.by === me ? "justify-end" : ""}`}>
        <span className={`max-w-[85%] break-words rounded-2xl px-3 py-1.5 text-sm font-semibold ${l.by === me ? "bg-info-soft" : "border-2 border-line"}`}>{l.by !== me && <span className="block text-[11px] font-black text-muted">{l.name}</span>}{l.text}</span></li>)}
    </ul>
    <div className="flex gap-2 overflow-x-auto">{quick.map((q) => <button key={q} type="button" onClick={() => send(q)} className="shrink-0 rounded-full border-2 border-line px-3 min-h-9 text-xs font-black">{q}</button>)}</div>
    <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); void send(t); }}>
      <input className="input min-w-0 flex-1" aria-label="Message" placeholder="Type a message" maxLength={200} value={t} onChange={(e) => setT(e.target.value)} />
      <button type="submit" className="btn btn-info !min-h-11 !px-4" disabled={!t.trim()}>Send</button></form>
    {err && <p role="alert" className="text-xs font-bold text-bad">{err}</p>}
  </section>);
}
