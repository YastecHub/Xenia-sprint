"use server";
import { requireUser } from "@/lib/session";

/** Archives (or brings back) the listed repeated and off-topic questions, 1,000 at a time, as the signed-in admin. */
export async function cleanupQuestionsAction(offset: number, undo: boolean): Promise<{ next: number | null; changed: number; error?: string }> {
  const { sb, isAdmin } = await requireUser();
  if (!isAdmin) return { next: null, changed: 0, error: "Only an admin can do this." };
  const { data, error } = await sb.from("_content_hidden").select("id").eq("kind", "question").order("id").range(offset, offset + 999);
  if (error) return { next: null, changed: 0, error: error.message };
  const ids = (data ?? []).map((r) => r.id as string);
  let changed = 0;
  for (let i = 0; i < ids.length; i += 200) {
    const r = await sb.from("questions").update({ status: undo ? "published" : "archived" }, { count: "exact" }).in("id", ids.slice(i, i + 200)).eq("status", undo ? "archived" : "published");
    if (r.error) return { next: null, changed, error: r.error.message };
    changed += r.count ?? 0;
  }
  return { next: ids.length === 1000 ? offset + 1000 : null, changed };
}

/** Hides (or brings back) the flashcard-built biochemistry questions listed in flashcard_q_hidden_bak, 1,000 at a time, as the signed-in admin. */
export async function hideFlashcardQuestionsAction(offset: number, undo: boolean): Promise<{ next: number | null; changed: number; error?: string }> {
  const { sb, isAdmin } = await requireUser();
  if (!isAdmin) return { next: null, changed: 0, error: "Only an admin can do this." };
  const { data, error } = await sb.from("flashcard_q_hidden_bak").select("question_id").order("question_id").range(offset, offset + 999);
  if (error) return { next: null, changed: 0, error: error.message };
  const ids = (data ?? []).map((r) => r.question_id as string);
  let changed = 0;
  for (let i = 0; i < ids.length; i += 200) {
    const r = await sb.from("questions").update({ status: undo ? "published" : "archived" }, { count: "exact" }).in("id", ids.slice(i, i + 200)).eq("status", undo ? "archived" : "published");
    if (r.error) return { next: null, changed, error: r.error.message };
    changed += r.count ?? 0;
  }
  return { next: ids.length === 1000 ? offset + 1000 : null, changed };
}
