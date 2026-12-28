"use server";
import { supabaseServer } from "@/lib/supabase/server";

export type Peek = { ok: true; title: string; lesson: string; lessonId: string; text: string } | { ok: false; reason: "locked" | "missing" };

/** A short read of another section, so a learner can look a term up and come straight back. */
export async function peekTermAction(sectionId: string): Promise<Peek> {
  if (!/^[0-9a-f-]{36}$/i.test(sectionId)) return { ok: false, reason: "missing" };
  const sb = await supabaseServer();
  const { data: s } = await sb.from("lesson_sections").select("title,body,lesson_id").eq("id", sectionId).maybeSingle();
  if (!s) return { ok: false, reason: "missing" };
  const [{ data: l }, { data: access }] = await Promise.all([
    sb.from("lessons").select("title").eq("id", s.lesson_id).maybeSingle(),
    sb.rpc("has_access"),
  ]);
  if (access === false && !(((await sb.rpc("free_lessons")).data as string[] | null) ?? []).includes(s.lesson_id)) return { ok: false, reason: "locked" };
  const keep: string[] = []; let n = 0;
  for (const line of String(s.body).split("\n")) {
    const t = line.trim();
    if (/^>\s*\*\*Build up/i.test(t) || /^!\[/.test(t)) continue;
    keep.push(line); n += line.length;
    if (n > 1100 && !t) break;
  }
  return { ok: true, title: s.title as string, lesson: (l?.title as string) ?? "", lessonId: s.lesson_id as string, text: keep.join("\n").trim().slice(0, 1600) };
}
