import Link from "next/link";
import { requireUser } from "@/lib/session";
import { loadLearn } from "@/lib/learn";
import { moduleCover, subjectCover } from "@/lib/moduleArt";
import { enrolAction, addOtherSubjectAction } from "../actions";
import { SubmitButton } from "@/components/SubmitButton";
import { ProgressBar } from "@/components/ui";
import { THEMES } from "@/lib/theme";
import { SemesterTabs } from "@/components/SemesterTabs";
import { AREAS, areaOf, isHundred } from "@/lib/areas";

export const metadata = { title: "Subjects" };
export default async function Subjects() {
  const { sb, user } = await requireUser();
  const { courses: all, doneIds } = await loadLearn(sb, user.id);
  const courses = all.map((c) => ({ ...c, doneIds }));
  const other = ((await sb.rpc("other_subjects")).data as { id: string; title: string; level: string }[] | null) ?? [];
  return (
    <div className="max-w-xl mx-auto space-y-4">
      <div><h1 className="text-2xl">Subjects</h1><p className="text-sm text-muted">Pick what you study. Each subject has its own learning path.</p></div>
      {isHundred(courses) ? <SemesterTabs panels={[1, 2].map((n) => semester(courses, n))} /> : <SemesterTabs panels={[1, 2, 3].map((n) => {
        const list = courses.filter((c) => c.modules.some((m) => m.semester === n) || (n === 1 && c.modules.length === 0));
        return list.length ? card(list) : null;
      })} />}
      {other.length > 0 && <section className="space-y-3" aria-label="Subjects from other levels">
        <div><h2 className="text-lg">From other levels</h2><p className="text-sm text-muted">Study these without changing level. Their XP does not count on your leaderboard.</p></div>
        {other.map((o) => (
          <form key={o.id} action={addOtherSubjectAction} className="card flex items-center gap-3"><input type="hidden" name="course" value={o.id} />
            <span className="min-w-0 flex-1"><span className="block font-black">{o.title}</span><span className="block text-xs font-bold text-muted">{o.level}</span></span>
            <SubmitButton busy="Adding" className="btn !min-h-10 !px-4 shrink-0">Add</SubmitButton></form>))}
      </section>}
    </div>);
}
/** One semester of 100 level: its courses under Biological, Chemical and Physical. Enrolling is by subject. */
function semester(courses: (Awaited<ReturnType<typeof loadLearn>>["courses"][number] & { doneIds: Set<string> })[], n: number) {
  const mods = courses.flatMap((c) => c.modules.filter((m) => m.semester === n).map((m) => ({ m, c }))).sort((a, b) => a.m.code.localeCompare(b.m.code));
  if (!mods.length) return null;
  return (<div className="space-y-5">{AREAS.map((area) => {
    const here = mods.filter((x) => areaOf(x.m.code) === area);
    if (!here.length) return null;
    return (<section key={area} className="space-y-3" aria-label={`${area} courses`}>
      <h2 className="text-lg font-black">{area} courses</h2>
      {here.map(({ m, c }) => { const done = m.lessons.filter((l) => c.doneIds.has(l.id)).length; return (
        <div key={m.id} className="card flex items-center gap-4">
          <span className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-2xl border-2 border-line bg-white" style={{ boxShadow: `0 4px 0 ${(THEMES[c.slug] ?? THEMES.default).d}` }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={moduleCover(m.code, c.slug)} alt="" className="size-full object-contain p-1.5" />
          </span>
          <div className="flex-1 min-w-0 space-y-1.5">
            <h3 className="text-lg font-black leading-tight">{m.code}</h3>
            <p className="text-xs text-muted line-clamp-2">{m.title}</p>
            {c.enrolled && <><ProgressBar value={done} max={m.lessons.length} label={`${m.code} progress`} /><div className="text-xs font-bold text-muted">{done}/{m.lessons.length} lessons</div></>}
          </div>
          {c.enrolled ? <Link className="btn btn-gold !min-h-10 !px-4 shrink-0" href={`/learn?c=${c.slug}&m=${m.id}`}>Open</Link>
            : <form action={enrolAction} className="shrink-0"><input type="hidden" name="course" value={c.id} /><input type="hidden" name="op" value="join" /><SubmitButton busy="Enrolling" className="btn !min-h-10 !px-4">Enrol</SubmitButton></form>}
        </div>); })}
    </section>); })}</div>);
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
