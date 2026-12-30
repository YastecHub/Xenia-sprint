import { PracticeButton } from "@/components/PracticeButton";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { LibrarySearch, type SItem } from "@/components/LibrarySearch";
import { Icon } from "@/components/Icons";
import { moduleCover } from "@/lib/moduleArt";
import { LibraryModules, type Group } from "@/components/LibraryModules";
import { ProgressRing } from "@/components/ProgressRing";
import { AREAS, areaOf, isHundred } from "@/lib/areas";
import { LibraryShell } from "@/components/LibraryShell";
import { preload } from "react-dom";
import { QuizHub } from "@/components/QuizHub";

export const metadata = { title: "Library and Quiz" };
export default async function LibraryHome({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const tab = (await searchParams).tab === "quiz" ? "quiz" : "library";
  const { sb, user, isStaff } = await requireUser();
  for (const n of ["practice", "exam", "friends", "own"]) preload(`/quiz/${n}.webp`, { as: "image" });
  const [{ data: courses }, { data: mods }, { data: enr }, { data: track }] = await Promise.all([
    sb.from("courses").select("id,slug,title,description,position,track").order("position"),
    sb.from("modules").select("id,course_id,code,title,position,status,semester").order("position"),
    sb.from("course_enrollments").select("course_id").eq("user_id", user.id),
    sb.rpc("my_track"),
  ]);
  const mine = new Set((enr ?? []).map((e) => e.course_id as string));
  const list = (courses ?? []).filter((c) => isStaff || mine.has(c.id as string)).sort((a, b) => Number(a.track !== track) - Number(b.track !== track));
  const ownList = list.filter((c) => c.track === track), restList = list.filter((c) => c.track !== track);
  const codes = (mods ?? []).filter((m) => list.some((c) => c.id === m.course_id) && m.code && m.status !== "archived").map((m) => m.code as string);
  const { data: li } = codes.length ? await sb.from("library_items").select("kind,drive_id,title,topic,module_code").in("module_code", codes) : { data: [] };
  const [{ data: pr }, { data: tt }] = await Promise.all([sb.from("library_progress").select("module_code,created_at").eq("user_id", user.id).not("item_key", "like", "textbook-%").not("item_key", "like", "slides-bk-%").order("created_at", { ascending: false }).limit(500), sb.from("library_totals").select("module_code,total").eq("user_id", user.id)]);
  const doneBy = new Map<string, number>(); for (const r of pr ?? []) if (r.module_code) doneBy.set(r.module_code as string, (doneBy.get(r.module_code as string) ?? 0) + 1);
  const totBy = new Map((tt ?? []).map((r) => [r.module_code as string, r.total as number]));
  const countBy = new Map<string, number>(); for (const e of li ?? []) if (e.kind !== "textbook") countBy.set(e.module_code as string, (countBy.get(e.module_code as string) ?? 0) + 1);
  // The saved total is exact (it is set when a module's library is opened); until then the number of listed items stands in for it.
  const totalOf = (code: string) => totBy.get(code) ?? countBy.get(code) ?? 0;
  const pct = (code: string) => { const t = totalOf(code); return t ? Math.min(100, Math.round(((doneBy.get(code) ?? 0) / t) * 100)) : 0; };
  const allT = codes.reduce((a, c) => a + totalOf(c), 0), allD = codes.reduce((a, c) => a + Math.min(doneBy.get(c) ?? 0, totalOf(c)), 0);
  const overall = allT ? Math.min(100, Math.round((allD / allT) * 100)) : 0;
  const recent: string[] = []; for (const r of pr ?? []) { const c = r.module_code as string | null; if (c && !recent.includes(c)) recent.push(c); }
  const bySubject: Group[] = ownList.map((c) => ({ id: c.id as string, title: c.title as string, tiles: (mods ?? []).filter((m) => m.course_id === c.id && m.code && m.status !== "archived").map((m) => ({ code: m.code as string, title: m.title as string, cover: moduleCover(m.code as string, c.slug as string), pct: pct(m.code as string) })) })).filter((g) => g.tiles.length > 0);
  const hundred = isHundred(ownList as { slug: string }[]);
  const tiles = (mods ?? []).filter((m) => ownList.some((c) => c.id === m.course_id) && m.code && m.status !== "archived").map((m) => ({ code: m.code as string, title: m.title as string, sem: m.semester as number, cover: moduleCover(m.code as string, ownList.find((c) => c.id === m.course_id)!.slug as string), pct: pct(m.code as string) })).sort((a, b) => a.code.localeCompare(b.code));
  const groups: Group[] = hundred ? AREAS.map((a) => ({ id: a, title: a, tiles: tiles.filter((t) => areaOf(t.code) === a) })).filter((g) => g.tiles.length > 0) : bySubject;
  const others: Group[] = restList.map((c) => ({ id: c.id as string, title: c.title as string, tiles: (mods ?? []).filter((m) => m.course_id === c.id && m.code && m.status !== "archived").map((m) => ({ code: m.code as string, title: m.title as string, cover: moduleCover(m.code as string, c.slug as string), pct: pct(m.code as string) })) })).filter((g) => g.tiles.length > 0);
  const items: SItem[] = (li ?? []).map((e) => ({ kind: e.kind as SItem["kind"], title: e.title as string, id: e.drive_id as string, code: e.module_code as string, topic: (e.topic as string) ?? "" }));
  const quizTop = <h1 className="text-2xl font-black">Library and Quiz</h1>;
  const libTop = (<header className="lib-top">
      <h1 className="text-2xl font-black flex-1 min-w-0">Library and Quiz</h1>
      {list.length > 0 && <ProgressRing pct={overall} done={allD} total={allT} />}
      <Link href="/subjects" aria-label="Add a subject" className="grid size-9 shrink-0 place-items-center rounded-full bg-gold text-black"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" aria-hidden><path d="M12 5v14M5 12h14" /></svg></Link>
      {list.length > 0 && <PracticeButton label="all modules" blitzHref="/blitz" flashHref="/flashcards" />}
    </header>);
  return (<LibraryShell initial={tab} topLibrary={libTop} topQuiz={quizTop} quiz={<QuizHub />} library={<>
    {list.length > 0 && <LibrarySearch items={items} />}
    {list.length === 0 && <p className="card text-center font-bold text-muted">Enrol in a course to see its library.</p>}
    {list.length > 0 && <LibraryModules groups={groups} others={others.filter((g) => g.tiles.length > 0)} recent={recent} bySemester={hundred} />}
  </>} />);
}
