import Link from "next/link";
import { requireUser } from "@/lib/session";
import { loadLearn } from "@/lib/learn";
import { subjectCover } from "@/lib/moduleArt";
import { enrolAction, addOtherSubjectAction } from "../actions";
import { SubmitButton } from "@/components/SubmitButton";
import { ProgressBar } from "@/components/ui";
import { THEMES } from "@/lib/theme";
import { SemesterTabs } from "@/components/SemesterTabs";

export const metadata = { title: "Subjects" };
export default async function Subjects() {
  const { sb, user } = await requireUser();
  const { courses } = await loadLearn(sb, user.id);
  const other = ((await sb.rpc("other_subjects")).data as { id: string; title: string; level: string }[] | null) ?? [];
  return (
    <div className="max-w-xl mx-auto space-y-4">
      <div><h1 className="text-2xl">Subjects</h1><p className="text-sm text-muted">Pick what you study. Each subject has its own learning path.</p></div>
      <SemesterTabs panels={(courses.every((c) => c.slug.startsWith("l100-")) ? [1, 2] : [1, 2, 3]).map((n) => {
        const list = courses.filter((c) => c.modules.some((m) => m.semester === n) || (n === 1 && c.modules.length === 0));
        return list.length ? card(list) : null;
      })} />
      {other.length > 0 && <section className="space-y-3" aria-label="Subjects from other levels">
        <div><h2 className="text-lg">From other levels</h2><p className="text-sm text-muted">Study these without changing level. Their XP does not count on your leaderboard.</p></div>
        {other.map((o) => (
          <form key={o.id} action={addOtherSubjectAction} className="card flex items-center gap-3"><input type="hidden" name="course" value={o.id} />
            <span className="min-w-0 flex-1"><span className="block font-black">{o.title}</span><span className="block text-xs font-bold text-muted">{o.level}</span></span>
            <SubmitButton busy="Adding" className="btn !min-h-10 !px-4 shrink-0">Add</SubmitButton></form>))}
      </section>}
    </div>);
}
function card(list: Awaited<ReturnType<typeof loadLearn>>["courses"]) {
  return (
      <div className="space-y-3">
        {list.map((c) => (
          <div key={c.id} className="card flex items-center gap-4">
            <span className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-2xl border-2 border-line bg-white" style={{ boxShadow: `0 4px 0 ${(THEMES[c.slug] ?? THEMES.default).d}` }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={subjectCover(c.slug)} alt="" className="size-full object-contain p-1.5" />
            </span>
            <div className="flex-1 min-w-0 space-y-1.5">
              <h2 className="text-lg leading-tight">{c.title}</h2>
              <p className="text-xs text-muted line-clamp-2">{c.description}</p>
              {c.enrolled && <><ProgressBar value={c.done} max={c.total} label={`${c.title} progress`} /><div className="text-xs font-bold text-muted">{c.done}/{c.total} lessons</div></>}
            </div>
            <div className="flex flex-col gap-2 shrink-0">
              {c.enrolled && <Link className="btn btn-gold !min-h-10 !px-4" href={`/learn?c=${c.slug}`}>Open</Link>}
              <form action={enrolAction}><input type="hidden" name="course" value={c.id} /><input type="hidden" name="op" value={c.enrolled ? "leave" : "join"} />
                <SubmitButton busy={c.enrolled ? "Leaving" : "Enrolling"} className={`btn !min-h-10 !px-4 w-full ${c.enrolled ? "" : "btn-gold"}`}>{c.enrolled ? "Leave" : "Enrol"}</SubmitButton></form>
            </div>
          </div>))}
      </div>);
}
