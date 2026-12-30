import type { SupabaseClient } from "@supabase/supabase-js";

/** A module by its code: the one on the learner's own level first, else a subject added from another level. */
export async function moduleByCode(sb: SupabaseClient, code: string) {
  const [{ data }, { data: mine }] = await Promise.all([
    sb.from("modules").select("id,code,title,course:courses!inner(slug,track)").eq("code", code),
    sb.rpc("my_track"),
  ]);
  const all = (data ?? []) as unknown as { id: string; code: string; title: string; course: { slug: string; track: string } }[];
  return all.find((m) => m.course.track === ((mine as string | null) ?? "mbbs")) ?? all[0] ?? null;
}
