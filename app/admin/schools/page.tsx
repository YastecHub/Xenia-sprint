import { loadJoined } from "@/lib/schoolsData";
import { buildReport } from "@/lib/schoolsReport";

export const dynamic = "force-dynamic";
export const metadata = { title: "Schools and levels" };

const day = (d: string | Date) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" });

export default async function Schools() {
  const { people, order } = await loadJoined();
  const { levels, list, named, count, total } = buildReport(people, order);

  return (<div className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h1 className="text-2xl font-black">Schools and levels</h1><p className="text-sm font-semibold text-muted">Xenia Sprint, {day(new Date())}</p></div>
      <a href="/admin/schools/pdf" download className="btn btn-info">Download PDF</a>
    </div>

    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {[["Joined", total], ["Schools", named], ...levels.map((l) => [l, count(people, l)])].map(([k, v]) => (
        <div key={k} className="rounded-2xl border-2 border-line px-4 py-3"><div className="text-2xl font-black tabular-nums">{v}</div><div className="text-xs font-black text-muted">{k}</div></div>))}
    </div>

    <section className="space-y-2">
      <h2 className="font-black">By school</h2>
      <div className="overflow-x-auto"><table className="w-full text-sm">
        <thead><tr className="border-b-2 border-line text-left text-muted"><th className="py-2 pr-3">School</th>{levels.map((l) => <th key={l} className="px-2 text-right">{l}</th>)}<th className="pl-2 text-right">Total</th></tr></thead>
        <tbody>{list.map(([s, rows]) => (<tr key={s} className="border-b border-line"><td className="py-2 pr-3 font-bold">{s}</td>{levels.map((l) => <td key={l} className="px-2 text-right tabular-nums">{count(rows, l)}</td>)}<td className="pl-2 text-right font-black tabular-nums">{rows.length}</td></tr>))}
          <tr className="font-black"><td className="py-2 pr-3">All</td>{levels.map((l) => <td key={l} className="px-2 text-right tabular-nums">{count(people, l)}</td>)}<td className="pl-2 text-right tabular-nums">{total}</td></tr></tbody>
      </table></div>
    </section>

    <section className="space-y-2">
      <h2 className="font-black">Who joined from each school</h2>
      {list.map(([s, rows]) => (<details key={s} className="rounded-2xl border-2 border-line px-4 py-3">
        <summary className="cursor-pointer font-black">{s} ({rows.length})</summary>
        <table className="mt-2 w-full text-sm"><tbody>{rows.map((p, i) => (<tr key={i} className="border-t border-line"><td className="py-1 pr-3">{p.name || "No name"}</td><td className="pr-3">{p.level}</td><td className="text-right text-muted">{day(p.joined)}</td></tr>))}</tbody></table>
      </details>))}
    </section>
  </div>);
}
