import type { SupabaseClient } from "@supabase/supabase-js";

/** Moving to 100 level puts every 100 level course on the account, so nothing has to be added one by one. */
export async function enrolAll100(sb: SupabaseClient, userId: string) {
  const { data } = await sb.from("courses").select("id").eq("track", "100l");
  for (const c of data ?? []) await sb.from("course_enrollments").upsert({ user_id: userId, course_id: c.id as string }, { ignoreDuplicates: true });
}
