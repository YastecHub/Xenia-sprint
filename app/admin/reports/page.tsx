import Link from "next/link";
import { requireUser } from "@/lib/session";
import { resolveReport, resolveUserReport } from "../actions";

export const metadata = { title: "Reports" };
export default async function Reports() {
  const { sb } = await requireUser();
  const { data } = await sb.rpc("admin_question_reports");
  type QR = { id: string; reason: string; at: string; stem: string | null; status: string | null; lesson: string | null; module: string | null; explanation: string | null; options: { text: string; correct: boolean }[] | null };
  const questions = (data as QR[] | null) ?? [];
  const { data: ur } = await sb.rpc("admin_user_reports");
  type UR = { id: string; reason: string; at: string; resolved: boolean; reported_id: string; reported: string; reported_username: string | null; reporter: string; times: number };
  const people = (ur as UR[] | null) ?? [];
  return (<><h1 className="text-2xl font-black">Reported people</h1>
    <div className="card divide-y divide-line">{people.map((r) => (
      <div key={r.id} className="py-3 space-y-1 text-sm" style={{ opacity: r.resolved ? .55 : 1 }}>
        <div className="font-bold">{r.reported}{r.reported_username ? ` (@${r.reported_username})` : ""} <span className="text-muted font-semibold">reported {r.times} {r.times === 1 ? "time" : "times"}</span></div>
        <div>Reason: {r.reason || "No reason given"}</div>
        <div className="text-muted">By {r.reporter} on {new Date(r.at).toLocaleDateString()}</div>
        <div className="flex gap-2">{r.reported_username && <Link className="btn !min-h-9 !py-1" href={`/u/${r.reported_username}`}>View profile</Link>}
          <Link className="btn !min-h-9 !py-1" href="/admin/people">Manage people</Link>
          <form action={resolveUserReport}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="on" value={r.resolved ? "0" : "1"} /><button className="btn !min-h-9 !py-1">{r.resolved ? "Reopen" : "Mark resolved"}</button></form></div></div>))}
      {!people.length && <p className="text-muted py-2">No reports about people.</p>}</div>
    <h1 className="text-2xl font-black pt-4">Reported questions</h1>
    <div className="card divide-y divide-line">{questions.map((r) => (
      <div key={r.id} className="py-3 space-y-2 text-sm">
        {r.module && <div className="text-muted font-bold">{r.module} · {r.lesson}{r.status && r.status !== "published" ? ` · ${r.status}` : ""}</div>}
        <div className="font-bold text-base">{r.stem ?? "(question removed)"}</div>
        {r.options?.map((o, i) => <div key={i} className={`rounded-2xl border-2 px-3 py-2 font-bold ${o.correct ? "border-ok bg-ok-soft" : "border-line"}`}>{o.text}{o.correct ? " (correct answer)" : ""}</div>)}
        {r.explanation && <div className="text-muted">{r.explanation}</div>}
        <div>Reason: {r.reason}</div>
        <form action={resolveReport}><input type="hidden" name="id" value={r.id} /><button className="btn !min-h-9 !py-1">Mark resolved</button></form></div>))}
      {!questions.length && <p className="text-muted py-2">No open reports.</p>}</div></>);
}
