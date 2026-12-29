import { requireUser } from "@/lib/session";
import { Exam } from "./exam";
import { moduleCover } from "@/lib/moduleArt";

export const metadata = { title: "CBT mock exam" };
export default async function Cbt() {
  const { sb, user } = await requireUser();
  const [{ data: courses }, { data: modules }, { data: en }] = await Promise.all([
    sb.from("courses").select("id,slug,title").order("position"),
    sb.from("modules").select("id,code,title,course_id,semester").eq("status", "published").order("semester").order("position"),
    sb.from("course_enrollments").select("course_id").eq("user_id", user.id),
  ]);
  const { data: att } = await sb.from("cbt_attempts").select("module_id,n,good,topics,at").eq("user_id", user.id).order("at", { ascending: false }).limit(80);
  const lessonIds = new Set<string>(); for (const a of att ?? []) for (const k of Object.keys((a.topics as Record<string, number[]>) ?? {})) lessonIds.add(k);
  const { data: ls } = lessonIds.size ? await sb.from("lessons").select("id,title").in("id", [...lessonIds].slice(0, 400)) : { data: [] as { id: string; title: string }[] };
  const lt = new Map((ls ?? []).map((l) => [l.id as string, l.title as string]));
  const history = (att ?? []).map((a) => ({ m: a.module_id as string, n: a.n as number, g: a.good as number, at: a.at as string, topics: Object.entries((a.topics as Record<string, number[]>) ?? {}).map(([id, v]) => ({ t: lt.get(id) ?? "", g: v[0], n: v[1] })).filter((x) => x.t) }));
  const mine = new Set((en ?? []).map((e) => e.course_id as string));
  const slugs = new Map((courses ?? []).map((c) => [c.id as string, c.slug as string]));
  const titles = new Map((courses ?? []).map((c) => [c.id as string, c.title as string]));
  const all = (modules ?? []).filter((m) => slugs.has(m.course_id as string));
  const enrolled = all.filter((m) => mine.has(m.course_id as string));
  return <Exam history={history} modules={(enrolled.length ? enrolled : all).map((m) => ({ id: m.id as string, code: (m.code as string) || "", title: m.title as string, cover: moduleCover((m.code as string) || "", slugs.get(m.course_id as string) ?? ""), sem: (m.semester as number) || 1, group: titles.get(m.course_id as string) ?? "" }))} />;
}
