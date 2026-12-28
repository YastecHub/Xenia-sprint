import { requireUser } from "@/lib/session";
import { Exam } from "./exam";
import { moduleCover } from "@/lib/moduleArt";

export const metadata = { title: "CBT mock exam" };
export default async function Cbt() {
  const { sb, user } = await requireUser();
  const [{ data: courses }, { data: modules }, { data: en }] = await Promise.all([
    sb.from("courses").select("id,slug").order("position"),
    sb.from("modules").select("id,code,title,course_id,semester").eq("status", "published").order("semester").order("position"),
    sb.from("course_enrollments").select("course_id").eq("user_id", user.id),
  ]);
  const mine = new Set((en ?? []).map((e) => e.course_id as string));
  const slugs = new Map((courses ?? []).map((c) => [c.id as string, c.slug as string]));
  const all = (modules ?? []).filter((m) => slugs.has(m.course_id as string));
  const enrolled = all.filter((m) => mine.has(m.course_id as string));
  return <Exam modules={(enrolled.length ? enrolled : all).map((m) => ({ id: m.id as string, code: (m.code as string) || "", title: m.title as string, cover: moduleCover((m.code as string) || "", slugs.get(m.course_id as string) ?? "") }))} />;
}
