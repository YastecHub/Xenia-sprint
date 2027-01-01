import type { SupabaseClient } from "@supabase/supabase-js";

export type Lesson = { id: string; title: string; position: number; module_id: string; prerequisite_lesson_id: string | null; is_sample: boolean; thumb: string | null };
export type Module = { id: string; title: string; position: number; course_id: string; semester: number; code: string; summary: string; lessons: Lesson[] };
export type Course = { track: string; id: string; slug: string; title: string; description: string; color: string; modules: Module[]; total: number; done: number; enrolled: boolean };

/** Every lesson on the map. The database hands back at most 1000 rows a request and there are more than that, so the later lessons of every subject (tests, final boss) used to be cut off: read it in pages. */
async function allMapLessons(sb: SupabaseClient, moduleIds: string[]): Promise<{ data: Record<string, unknown>[] }> {
  const rows: Record<string, unknown>[] = [];
  if (!moduleIds.length) return { data: rows };
  for (let from = 0; from < 20000; from += 1000) {
    const { data } = await sb.from("lessons").select("id,title,position,module_id,prerequisite_lesson_id,is_sample,thumb").eq("on_map", true).in("module_id", moduleIds).order("position").order("id").range(from, from + 999);
    rows.push(...((data ?? []) as Record<string, unknown>[]));
    if (!data || data.length < 1000) break;
  }
  return { data: rows };
}
export async function loadLearn(sb: SupabaseClient, userId: string): Promise<{ courses: Course[]; doneIds: Set<string> }> {
  // Lessons are asked for by the modules this learner can see, so other levels are never read.
  const mods = sb.from("modules").select("id,title,position,course_id,semester,code,summary").not("title", "like", "[SAMPLE]%").order("semester").order("position").then((r) => r);
  const [{ data: cs }, { data: ms }, { data: ls }, { data: lp }, { data: en }, { data: mine }] = await Promise.all([
    sb.from("courses").select("id,slug,title,description,color,track,status").order("position"),
    mods,
    mods.then(({ data }) => allMapLessons(sb, (data ?? []).map((m) => m.id as string))),
    sb.from("lesson_progress").select("lesson_id").eq("user_id", userId),
    sb.from("course_enrollments").select("course_id").eq("user_id", userId),
    sb.rpc("my_track"),
  ]);
  const done = new Set((lp ?? []).map((r) => r.lesson_id as string));
  const enrolled = new Set((en ?? []).map((r) => r.course_id as string));
  // Own level first; subjects added from other levels follow.
  // Courses that are not released yet (radiography, physiotherapy) stay out of every list, even for the owner, unless they were added.
  // JAMB drafts show while you are on the JAMB level; the database only lets admins onto it.
  const courses = [...(cs ?? [])].filter((c) => c.status === "published" || enrolled.has(c.id) || (c.track === "jamb" && mine === "jamb")).sort((a, b) => Number(a.track !== mine) - Number(b.track !== mine)).map((c) => {
    const modules = (ms ?? []).filter((m) => m.course_id === c.id).map((m) => ({ ...m, lessons: (ls ?? []).filter((l) => l.module_id === m.id) as Lesson[] }));
    const all = modules.flatMap((m) => m.lessons);
    return { ...c, modules, total: all.length, done: all.filter((l) => done.has(l.id)).length, enrolled: enrolled.has(c.id) || (c.track === "jamb" && mine === "jamb") } as Course;
  });
  return { courses, doneIds: done };
}

/** First unfinished lesson whose prerequisite is complete. */
export function nextLesson(course: Course, done: Set<string>): Lesson | null {
  for (const m of course.modules) for (const l of m.lessons)
    if (!done.has(l.id) && (!l.prerequisite_lesson_id || done.has(l.prerequisite_lesson_id))) return l;
  return null;
}

export function courseEmoji(slug: string, title: string) {
  const k = `${slug} ${title}`.toLowerCase();
  return k.includes("anat") ? "🦴" : k.includes("physio") ? "🫀" : k.includes("bio") || k.includes("chem") ? "🧪" : "📘";
}
