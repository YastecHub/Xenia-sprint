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
type Other = { id: string; title: string; level_id: string; codes: { code: string; semester: number }[] };
/** The picture for a subject picked from another level, found by its first course code (these rows carry no slug). */
const pic = (mods: { code: string }[], slug = "") => mods.map((m) => moduleCover(m.code, slug)).find((p) => !p.includes("planes-osmosis")) ?? subjectCover(slug);
const Cover = ({ src }: { src: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <span className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-2xl border-2 border-line bg-white"><img src={src} alt="" loading="lazy" decoding="async" className="size-full object-contain p-1" /></span>);
/** "First semester: BIO 101, CHM 101 · Second semester: BIO 102" */
const codes = (mods: { code: string; semester: number }[]) => ["First", "Second", "Third"]
  .map((name, i) => { const here = mods.filter((m) => m.semester === i + 1).map((m) => m.code).filter(Boolean); return here.length ? `${name} semester: ${here.join(", ")}` : ""; })
  .filter(Boolean).join(" · ");
export default async function Subjects({ searchParams }: { searchParams: Promise<{ level?: string }> }) {
  const pick = (await searchParams).level;
  const { sb, user } = await requireUser();
  const { courses: all, doneIds } = await loadLearn(sb, user.id);
  const [{ data: mine }, { data: others }, { data: tracks }] = await Promise.all([sb.rpc("my_track"), sb.rpc("other_subjects"), sb.from("tracks").select("id,title").order("position")]);
  const track = (mine as string | null) ?? "mbbs";
  const courses = all.filter((c) => c.track === track).map((c) => ({ ...c, doneIds }));
  const added = all.filter((c) => c.track !== track && c.enrolled);
  const other = (others as Other[] | null) ?? [];
  const levels = (tracks ?? []).map((t) => ({ id: t.id as string, title: t.title as string, added: added.filter((c) => c.track === t.id), more: other.filter((o) => o.level_id === t.id) }))
    .filter((l) => l.added.length + l.more.length > 0);
  return (
    <div className="max-w-xl lg:max-w-5xl mx-auto space-y-4">
      <div><h1 className="text-2xl">Subjects</h1><p className="text-sm text-muted">Pick what you study. Each subject has its own learning path.</p></div>
      {!(pick && levels.some((l) => l.id === pick)) && (track === "jamb" ? card(courses) : isHundred(courses) ? <SemesterTabs panels={[1, 2].map((n) => semester(courses, n))} /> : <SemesterTabs panels={[1, 2, 3].map((n) => {
        const list = courses.filter((c) => c.modules.some((m) => m.semester === n) || (n === 1 && c.modules.length === 0));
        return list.length ? card(list) : null;
      })} />)}
      {pick && levels.find((l) => l.id === pick) ? (() => { const l = levels.find((x) => x.id === pick)!; return (
        <section className="space-y-3" aria-label={l.title}>
          <Link href="/subjects" className="font-black text-info text-sm">&larr; All levels</Link>
          <div><h2 className="text-xl">{l.title}</h2><p className="text-sm text-muted">Study these without changing level. They earn no XP and stay off this level&apos;s leaderboard.</p></div>
          <SemesterTabs panels={[1, 2, 3].filter((n) => n < 3 || l.added.some((c) => c.modules.some((m) => m.semester === 3)) || l.more.some((o) => o.codes.some((m) => m.semester === 3))).map((n) => {
            const sems = (x: { code: string; semester: number }[]) => x.filter((m) => m.semester === n).map((m) => m.code).filter(Boolean).join(", ");
            const has = (x: { code: string; semester: number }[]) => x.some((m) => m.semester === n) || (n === 1 && x.length === 0);
            const added = l.added.filter((c) => has(c.modules)), more = l.more.filter((o) => has(o.codes));
            if (!added.length && !more.length) return null;
            return (<ul className="space-y-3">
              {added.map((c) => (
                <li key={c.id} className="card flex items-center gap-2">
                  <Cover src={pic(c.modules.filter((m) => m.semester === n), c.slug)} />
                  <span className="min-w-0 flex-1"><span className="block font-black">{c.title}</span><span className="block text-xs font-bold text-muted">{sems(c.modules)}</span></span>
                  <Link className="btn btn-gold !min-h-10 !px-4 shrink-0" href={`/learn?c=${c.slug}`}>Open</Link>
                  <form action={enrolAction} className="shrink-0"><input type="hidden" name="course" value={c.id} /><input type="hidden" name="op" value="leave" /><SubmitButton busy="Removing" className="btn !min-h-10 !px-3">Remove</SubmitButton></form>
                </li>))}
              {more.map((o) => (
                <li key={o.id} className="card"><form action={addOtherSubjectAction} className="flex items-center gap-3"><input type="hidden" name="course" value={o.id} />
                  <Cover src={pic(o.codes.filter((m) => m.semester === n))} />
                  <span className="min-w-0 flex-1"><span className="block font-black">{o.title}</span><span className="block text-xs font-bold text-muted">{sems(o.codes)}</span></span>
                  <SubmitButton busy="Adding" className="btn !min-h-10 !px-4 shrink-0">Add</SubmitButton></form></li>))}
            </ul>);
          })} />
        </section>); })() : levels.length > 0 && <section className="space-y-3 pt-2" aria-label="Other levels">
        <div><h2 className="text-lg">Other levels</h2><p className="text-sm text-muted">Pick a level, then the subjects you want. No change of level, no XP.</p></div>
        <ul className="grid grid-cols-1 gap-3">
          {levels.map((l) => (<li key={l.id}><Link href={`/subjects?level=${l.id}`} className="card flex items-center gap-3">
            <span className="min-w-0 flex-1"><span className="block font-black">{l.title}</span><span className="block text-xs font-bold text-muted">{l.more.length + l.added.length} subjects{l.added.length ? ` · ${l.added.length} added` : ""}</span></span>
            <span className="set-chev" aria-hidden /></Link></li>))}
        </ul>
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
      <div className="grid gap-3 lg:grid-cols-2">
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
