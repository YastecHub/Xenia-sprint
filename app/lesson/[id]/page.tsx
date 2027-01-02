import { isCheck, isTest } from "@/lib/mapKind";
import { recap } from "@/lib/recap";
import { isFreeNote } from "@/lib/freeNotes";
import { notFound, redirect } from "next/navigation";
import { requireUser, getHearts } from "@/lib/session";
import { LessonFlow } from "./runner";
import { blockedIds } from "@/lib/driveProbe";
import { HELD_BOOKS } from "@/lib/textbookLock";
import { BOOKS } from "@/lib/ownSlides";
import { loadGlossary, linker } from "@/lib/termLinks";
import { studyFor, spreadVideos, type Study } from "@/lib/attach";
import { withBank } from "@/lib/videoBank";
import { l100Lesson, l100Section } from "@/lib/l100";
import type { QuizState } from "../../(app)/actions";

export default async function LessonPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ from?: string; ret?: string }> }) {
  const { id } = await params;
  const retId = (await searchParams).ret; 
  const from = (await searchParams).from; const backTo = typeof from === "string" && /^\/(plan|library|learn|blitz|flashcards)(\/|\?|$)/.test(from) ? from : null;
  const { sb, user, isSuper } = await requireUser();
  const { data: lesson } = await sb.from("lessons").select("id,title,body,objectives,source_ref,is_sample,module_id,prerequisite_lesson_id,thumb").eq("id", id).maybeSingle();
  if (!lesson) notFound();
  const { data: access } = await sb.rpc("has_access");
  if (access === false && !(((await sb.rpc("free_lessons")).data as string[] | null) ?? []).includes(id)) redirect("/plans");
  const [{ data: qsRaw, error: qsErr }, { data: done }, { data: mod }, { data: secs }, { data: sprog }, { data: qstate }, { data: chk }, { data: cardRows }] = await Promise.all([
    sb.rpc("lesson_pool", { p_lesson: id }),
    sb.from("lesson_progress").select("lesson_id").eq("user_id", user.id).eq("lesson_id", id).maybeSingle(),
    sb.from("modules").select("code,course_id,courses(slug,title,track)").eq("id", lesson.module_id).single(),
    sb.from("lesson_sections").select("id,position,title,body,source,textbook_ref,videos,slides,summary,checks,models,status").eq("lesson_id", id).order("position"),
    sb.from("section_progress").select("section_id").eq("user_id", user.id),
    sb.rpc("quiz_state", { p_lesson: id }),
    sb.from("check_progress").select("ticks").eq("user_id", user.id).eq("lesson_id", id).maybeSingle(),
    sb.from("flashcards").select("id,front,back,image,image_back,section_id").eq("lesson_id", id).eq("hidden", false).order("position"),
  ]);
  /* The question pool must never silently come back empty: a lesson that looks quiz-less shows "Complete lesson", which the server then refuses.
     Retry once, and if it still fails show the error page (with a Try again button) instead of a wrong screen. */
  type PoolQ = { id: string; stem: string; image: string | null; position: number; section_id: string | null; kind: string; qtype: string | null; payload: unknown; model3d: unknown; time_limit: number | null; question_options: { id: string; text: string; position: number }[] };
  let qs = (qsRaw as PoolQ[] | null) ?? null;
  if (qsErr || !Array.isArray(qs)) {
    const again = await sb.rpc("lesson_pool", { p_lesson: id });
    if (again.error || !Array.isArray(again.data)) throw new Error("Could not load the quiz questions. Please try again.");
    qs = again.data as PoolQ[];
  }
  const { data: sibs } = await sb.from("lessons").select("id,title").eq("module_id", lesson.module_id).eq("on_map", true).order("position");
  const sibIds = (sibs ?? []).filter((r) => !isCheck(r.title)).map((r) => r.id);
  // A test or clinical level sits between lessons: it is numbered by the lessons before it and shows what they covered.
  const at = (sibs ?? []).findIndex((r) => r.id === lesson.id), check = isCheck(lesson.title);
  let since = at; while (check && since > 0 && !isCheck(sibs![since - 1].title)) since--;
  const covered = check && at > 0 ? sibs!.slice(since, at) : [];
  const before = (sibs ?? []).slice(0, Math.max(0, at)).filter((r) => !isCheck(r.title)).length;
  const lessonNo = Math.max(1, check ? before : sibIds.indexOf(lesson.id) + 1), lessonTotal = Math.max(sibIds.length, lessonNo);
  const course = (mod as unknown as { courses: { slug: string; title: string; track: string } } | null)?.courses;
  const practice = !!course && course.track !== (((await sb.rpc("my_track")).data as string | null) ?? "mbbs");

  let lockedBy: string | null = null;
  if (lesson.prerequisite_lesson_id && !isSuper) {
    const { data: pre } = await sb.from("lesson_progress").select("lesson_id").eq("user_id", user.id).eq("lesson_id", lesson.prerequisite_lesson_id).maybeSingle();
    if (!pre) { const { data: pl } = await sb.from("lessons").select("title").eq("id", lesson.prerequisite_lesson_id).maybeSingle(); lockedBy = pl?.title ?? "the previous lesson"; }
  }
  const hearts = await getHearts();
  const { count: tried } = await sb.from("quiz_attempts").select("id", { count: "exact", head: true }).eq("user_id", user.id).eq("lesson_id", id);
  const questions = (qs ?? []).map((q) => ({ id: q.id, stem: q.stem, image: q.image, kind: q.kind, qtype: q.qtype ?? undefined, payload: q.payload as never, time_limit: q.time_limit ?? undefined, model3d: q.model3d as { key: string; focus?: string[] } | null, options: [...(q.question_options ?? [])].sort((a, b) => a.position - b.position) }));
  // 100 level keeps its own families, so a medical lesson never links into a level that is still closed.
  const family = ["l100-biology", "l100-zoology", "l100-pharmacy"].includes(course?.slug ?? "") ? "l100bio" : ["anatomy", "physiology", "biochemistry", "jupeb-biology"].includes(course?.slug ?? "") ? "bio" : (course?.slug ?? "");
  const link = linker(await loadGlossary(sb as never, family).catch(() => []), family, id);
  const ret = retId && /^[0-9a-f-]{36}$/i.test(retId) && retId !== id ? (await sb.from("lessons").select("id,title").eq("id", retId).maybeSingle()).data : null;
  const sections = spreadVideos((secs ?? []).map((x) => ({ ...x, body: link(String(x.body ?? "")), videos: (x.videos as { id: string; title: string; channel?: string }[]) ?? [], checks: (x.checks as string[]) ?? [],
    models: (x.models as { key: string; focus?: string[]; caption?: string }[]) ?? [], questions: (qs ?? []).filter((q) => q.section_id === x.id && !q.model3d).map((q) => ({ id: q.id, stem: q.stem, image: q.image, kind: q.kind, qtype: q.qtype, payload: q.payload, options: [...(q.question_options ?? [])].sort((a, b) => a.position - b.position) })),
    more: (qs ?? []).filter((q) => q.section_id !== x.id && !q.model3d).map((q) => ({ id: q.id, stem: q.stem, image: q.image, kind: q.kind, qtype: q.qtype, payload: q.payload, options: [...(q.question_options ?? [])].sort((a, b) => a.position - b.position) })) })));
  // Sections show only slides a learner can open, and carry the handwritten notes that match them.
  const code = (mod as unknown as { code?: string } | null)?.code;
  const bks = code ? BOOKS[code] ?? [] : [];
  const all = [...bks.map((b) => b.id), ...sections.flatMap((x) => ((x.slides as { id: string }[] | null) ?? []).map((y) => y.id))].filter((i) => !i.startsWith("own-"));
  const blocked = all.length ? await blockedIds(all) : new Set<string>();
  const titles = sections.map((z) => z.title as string);
  const lt = (lesson as unknown as { thumb?: string | null }).thumb; const art = lt && /^[a-z0-9-]{1,80}$/.test(lt) && !/^(e|p|fc|mod)-/.test(lt) ? `/media/${lt}` : "";
  const withNotes = sections.map((x, i) => ({ ...x, slides: studyFor(code, lesson.title, titles, i, (x.slides as Study[] | null) ?? [], blocked).map((y) => ({ ...y, art, mc: code ?? "" })) }));
  // Free mode: only the first slide and first video of the module play here; no textbooks. The rest show as padlocks with no names.
  // Textbook cards are not shown inside sections: the owner is writing the textbooks.
  const paid = (await sb.rpc("has_access")).data !== false;
  const used = new Set<string>();
  const extra = l100Lesson(code, lesson.title);
  const filled = extra ? withNotes.map((x) => l100Section(x, code!, lesson.title, paid, used)) : withNotes;
  let shown = withBank(filled, code, lesson.title).map((x) => ({ ...x, slides: x.slides.filter((y) => y.kind !== "textbook" && !(y as { x?: string }).x && !HELD_BOOKS.has(y.id)) }));
  if (!paid) {
    const open = new Set(((await sb.rpc("free_open_ids")).data as string[] | null) ?? []);
    shown = shown.map((x) => {
      const slides = x.slides.filter((y) => y.kind !== "textbook" && !HELD_BOOKS.has(y.id) && isFreeNote(y.id)).map((y) => ({ ...y, title: y.id.startsWith("own-") ? "Handwritten notes" : "Slides", note: undefined })), videos = x.videos.filter((v) => open.has(v.id)).map((v) => ({ id: v.id, title: "Video" }));
      return { ...x, slides, videos, masked: true, locked: x.slides.length - slides.length + x.videos.length - videos.length };
    });
  }
  const checkBody = lesson.body || (isTest(lesson.title) ? `**This is a ${course?.track === "jamb" ? "mock" : "test"}.** It asks questions from the ${covered.length} lessons below. You need 70% to pass.` : lesson.title.startsWith("Clinical Level") ? "**This is a clinical level.** It tests the last five lessons with clinical cases only: injuries, signs, nerve and vessel damage and what you would do. You need 70 percent to pass and unlock the next lessons. Revise the lessons before you start." : lesson.title.startsWith("Final Boss") ? "**This is the final boss.** It mixes everything in this module, including clinical cases. You need 70 percent to pass." : "Add approved class content here.");
  const { data: coveredParts } = covered.length ? await sb.from("lesson_sections").select("lesson_id,title,body").in("lesson_id", covered.map((c) => c.id)).order("position") : { data: null };
  const covers = coveredParts?.length ? recap(covered, coveredParts, before - covered.length + 1) : null;
  return <LessonFlow practice={practice} retLesson={ret ? { id: ret.id as string, title: ret.title as string } : null} firstTrial={(tried ?? 0) === 0} cards={cardRows ?? []} lessonNo={lessonNo} lessonTotal={lessonTotal} lockedBy={lockedBy} sections={shown as never} sectionsDone={(sprog ?? []).map((r) => r.section_id)} lessonId={lesson.id} title={course?.track === "jamb" ? lesson.title.replace(/^Test (?=\d)/, "Mock ") : lesson.title} body={checkBody} covers={covers} subject={(mod as unknown as { code?: string } | null)?.code ?? ""} intro={extra ? { overview: extra.overview, concepts: extra.concepts } : null} objectives={lesson.objectives?.length ? lesson.objectives : extra?.objectives ?? []} sourceRef={lesson.source_ref} isSample={lesson.is_sample} courseSlug={course?.slug ?? null} backHref={backTo ?? (course ? `/learn?c=${course.slug}&m=${lesson.module_id}&l=${lesson.id}` : "/learn")} questions={questions} saved={(qstate as QuizState | null) ?? null} ticks={(chk?.ticks as Record<string, boolean> | undefined) ?? {}} alreadyDone={!!done} hearts={hearts.hearts} nextIn={hearts.next_in} />;
}
