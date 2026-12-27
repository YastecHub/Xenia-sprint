import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { GermPatrol } from "./game";

export const metadata = { title: "Germ Patrol" };
export default async function Page() {
  const { sb, user, isAdmin } = await requireUser();
  if (!isAdmin) redirect("/blitz");   // admins try it first
  const [{ data: courses }, { data: modules }, { data: en }] = await Promise.all([
    sb.from("courses").select("id"),
    sb.from("modules").select("id,code,title,course_id").eq("status", "published").order("position"),
    sb.from("course_enrollments").select("course_id").eq("user_id", user.id),
  ]);
  const seen = new Set((courses ?? []).map((c) => c.id as string)), mine = new Set((en ?? []).map((e) => e.course_id as string));
  const all = (modules ?? []).filter((m) => seen.has(m.course_id as string)), enrolled = all.filter((m) => mine.has(m.course_id as string));
  return <GermPatrol modules={(enrolled.length ? enrolled : all).map((m) => ({ id: m.id as string, code: (m.code as string) || "", title: m.title as string }))} />;
}
