import type { SupabaseClient } from "@supabase/supabase-js";

/** True when a lesson this user can open lists the slide. The row policies decide; the database function only makes the search quick. */
export async function slideVisible(sb: SupabaseClient, slide: { id: string; kind?: string }): Promise<boolean> {
  const { data, error } = await sb.rpc("slide_visible", { p_slide: slide });
  if (!error) return data === true;
  // The function is not in the database yet: ask the slow way.
  const r = await sb.from("lesson_sections").select("id").contains("slides", JSON.stringify([slide])).limit(1);
  return !!r.data?.length;
}
