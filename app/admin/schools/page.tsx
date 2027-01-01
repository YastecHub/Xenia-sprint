import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { PrintReport } from "@/components/PrintReport";

export const dynamic = "force-dynamic";
export const metadata = { title: "Schools and levels" };

type Row = { display_name: string | null; school: string | null; track: string | null; created_at: string };
const NONE = "School not given";
// The same college typed in different ways counts once. Saved profiles are not changed.
const clean = (s: string | null) => {
  const t = (s ?? "").trim().replace(/\s+/g, " ");
  if (!t) return NONE;
  return /lasucom|lagos state.*college of medicine/i.test(t) ? "Lagos State University College of Medicine (LASUCOM)" : t;
};
const day = (d: string | Date) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" });

export default async function Schools() {
  const { sb } = await requireUser();
  const people: Row[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await sb.from("profiles").select("display_name,school,track,created_at").order("created_at").order("id").range(from, from + 999);
    if (error) redirect("/admin");
    people.push(...((data ?? []) as Row[]));
    if ((data?.length ?? 0) < 1000) break;
  }
  const { data: tracks } = await sb.from("tracks").select("id,title,position").order("position");
  const title = new Map((tracks ?? []).map((t) => [t.id as string, t.title as string]));
  const levelOf = (p: Row) => title.get(p.track ?? "") ?? "Level not given";
  const levels = [...new Set([...(tracks ?? []).map((t) => t.title as string), ...people.map(levelOf)])].filter((l) => people.some((p) => levelOf(p) === l));

  const schools = new Map<string, Row[]>();
  for (const p of people) { const k = clean(p.school); schools.set(k, [...(schools.get(k) ?? []), p]); }
  const list = [...schools].sort(([a, x], [b, y]) => Number(a === NONE) - Number(b === NONE) || y.length - x.length || a.localeCompare(b));
  const named = list.filter(([s]) => s !== NONE).length;
  const count = (rows: Row[], level: string) => rows.filter((p) => levelOf(p) === level).length;

  return (<div id="report" className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h1 className="text-2xl font-black">Schools and levels</h1><p className="text-sm font-semibold text-muted">Xenia Sprint, {day(new Date())}</p></div>
      <PrintReport />
    </div>

    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {[["Joined", people.length], ["Schools", named], ...levels.map((l) => [l, count(people, l)])].map(([k, v]) => (
        <div key={k} className="rounded-2xl border-2 border-line px-4 py-3"><div className="text-2xl font-black tabular-nums">{v}</div><div className="text-xs font-black text-muted">{k}</div></div>))}
    </div>

    <section className="space-y-2">
      <h2 className="font-black">By school</h2>
      <div className="overflow-x-auto"><table className="w-full text-sm">
        <thead><tr className="border-b-2 border-line text-left text-muted"><th className="py-2 pr-3">School</th>{levels.map((l) => <th key={l} className="px-2 text-right">{l}</th>)}<th className="pl-2 text-right">Total</th></tr></thead>
        <tbody>{list.map(([s, rows]) => (<tr key={s} className="border-b border-line"><td className="py-2 pr-3 font-bold">{s}</td>{levels.map((l) => <td key={l} className="px-2 text-right tabular-nums">{count(rows, l)}</td>)}<td className="pl-2 text-right font-black tabular-nums">{rows.length}</td></tr>))}
          <tr className="font-black"><td className="py-2 pr-3">All</td>{levels.map((l) => <td key={l} className="px-2 text-right tabular-nums">{count(people, l)}</td>)}<td className="pl-2 text-right tabular-nums">{people.length}</td></tr></tbody>
      </table></div>
    </section>

    <section className="space-y-2">
      <h2 className="font-black">Who joined from each school</h2>
      {list.map(([s, rows]) => (<details key={s} className="rounded-2xl border-2 border-line px-4 py-3">
        <summary className="cursor-pointer font-black">{s} ({rows.length})</summary>
        <table className="mt-2 w-full text-sm"><tbody>{rows.map((p, i) => (<tr key={i} className="border-t border-line"><td className="py-1 pr-3">{p.display_name || "No name"}</td><td className="pr-3">{levelOf(p)}</td><td className="text-right text-muted">{day(p.created_at)}</td></tr>))}</tbody></table>
      </details>))}
    </section>
  </div>);
}
