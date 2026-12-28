import type { SupabaseClient } from "@supabase/supabase-js";
import { parseBody, type NoteData } from "@/lib/autoNotes";

// A long section is read as several sets: own-auto-<section>-2of3 is the second of three.
const UUID = /^own-auto-([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?:-([1-9])of([1-9]))?$/;
export const autoSectionId = (id: string) => UUID.exec(id)?.[1] ?? null;
export const autoPart = (id: string): [number, number] => { const m = UUID.exec(id); return [Number(m?.[2] ?? 1), Number(m?.[3] ?? 1)]; };

/** Reads a section the signed-in learner may see and shapes it into notes. */
export async function loadNote(sb: SupabaseClient, sectionId: string): Promise<NoteData | null> {
  const { data } = await sb.from("lesson_sections").select("title,body,summary,lessons(title,modules(code))").eq("id", sectionId).maybeSingle();
  if (!data) return null;
  const l = data.lessons as unknown as { title: string; modules: { code: string } | { code: string }[] } | null;
  const mod = l ? (Array.isArray(l.modules) ? l.modules[0]?.code : l.modules?.code) : "";
  const p = parseBody(data.title as string, (data.body as string) ?? "", (data.summary as string) ?? "");
  return { module: mod || "Xenia", lesson: l?.title ?? "", title: data.title as string, intro: p.intro, facts: p.facts };
}
