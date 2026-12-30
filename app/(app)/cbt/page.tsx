import { requireUser } from "@/lib/session";
import { Exam } from "./exam";
import { moduleCover } from "@/lib/moduleArt";

export const metadata = { title: "CBT mock exam" };
export default async function Cbt() {
  const { sb, user } = await requireUser();
  const [{ data: courses }, { data: modules }, { data: en }] = await Promise.all([
    sb.from("courses").select("id,slug,title,track").order("position"),
    sb.from("modules").select("id,code,title,course_id,semester").eq("status", "published").order("semester").order("position"),
    sb.from("course_enrollments").select("course_id").eq("user_id", user.id),
  ]);
  const { data: att } = await sb.from("cbt_attempts").select("module_id,n,good,topics,at").eq("user_id", user.id).order("at", { ascending: false }).limit(80);
  const lessonIds = new Set<string>(); for (const a of att ?? []) for (const k of Object.keys((a.topics as Record<string, number[]>) ?? {})) lessonIds.add(k);
  const { data: ls } = lessonIds.size ? await sb.from("lessons").select("id,title").in("id", [...lessonIds].slice(0, 400)) : { data: [] as { id: string; title: string }[] };
  const lt = new Map((ls ?? []).map((l) => [l.id as string, l.title as string]));
  const history = (att ?? []).map((a) => ({ m: a.module_id as string, n: a.n as number, g: a.good as number, at: a.at as string, topics: Object.entries((a.topics as Record<string, number[]>) ?? {}).map(([id, v]) => ({ t: lt.get(id) ?? "", g: v[0], n: v[1] })).filter((x) => x.t) }));
  const [{ data: mt }, { data: trs }] = await Promise.all([sb.rpc("my_track"), sb.from("tracks").select("id,title")]);
  const myTrack = (mt as string | null) ?? "mbbs";
  const trackOf = new Map((courses ?? []).map((c) => [c.id as string, c.track as string]));
  const lvTitle = new Map((trs ?? []).map((t) => [t.id as string, t.title as string]));
  const mine = new Set((en ?? []).map((e) => e.course_id as string));
  const slugs = new Map((courses ?? []).map((c) => [c.id as string, c.slug as string]));
  const titles = new Map((courses ?? []).map((c) => [c.id as string, c.title as string]));
  const all = (modules ?? []).filter((m) => slugs.has(m.course_id as string));
  const enrolled = all.filter((m) => mine.has(m.course_id as string));
  const pool0 = enrolled.length ? enrolled : all;
  // Medicine: one entry per subject, and its paper draws from every module of that subject.
  const seenC = new Set<string>();
  const pool = pool0.filter((m) => { if (['100l', 'jupeb'].includes(trackOf.get(m.course_id as string) ?? '')) return true; const k = m.course_id as string; if (seenC.has(k)) return false; seenC.add(k); return true; });
  const medIds = pool.filter((m) => !["100l", "jupeb"].includes(trackOf.get(m.course_id as string) ?? "")).map((m) => m.id as string);
  const { data: lrows } = medIds.length ? await sb.from("lessons").select("id,module_id").in("module_id", medIds).eq("status", "published").eq("on_map", true) : { data: [] as { id: string; module_id: string }[] };
  const lessonsBy = new Map<string, string[]>(); for (const l of lrows ?? []) lessonsBy.set(l.module_id as string, [...(lessonsBy.get(l.module_id as string) ?? []), l.id as string]);
  return <Exam history={history} modules={pool.map((m) => ({ own: trackOf.get(m.course_id as string) === myTrack, level: lvTitle.get(trackOf.get(m.course_id as string) ?? "") ?? "", lessons: lessonsBy.get(m.id as string) ?? [], mixed: medIds.includes(m.id as string), id: m.id as string, code: medIds.includes(m.id as string) ? (titles.get(m.course_id as string) ?? "") : (m.code as string) || "", title: medIds.includes(m.id as string) ? `Every ${titles.get(m.course_id as string) ?? ""} module, questions from anywhere` : m.title as string, cover: moduleCover((m.code as string) || "", slugs.get(m.course_id as string) ?? ""), sem: medIds.includes(m.id as string) ? 1 : (m.semester as number) || 1, group: titles.get(m.course_id as string) ?? "" }))} />;
}
