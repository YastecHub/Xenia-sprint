import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import type { Joined } from "@/lib/schoolsReport";

/** Everyone who has joined, oldest first. Names, schools, levels and join dates only. */
export async function loadJoined() {
  const { sb } = await requireUser();
  const { data: tracks } = await sb.from("tracks").select("id,title,position").order("position");
  const title = new Map((tracks ?? []).map((t) => [t.id as string, t.title as string]));
  const people: Joined[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await sb.from("profiles").select("display_name,school,track,created_at").order("created_at").order("id").range(from, from + 999);
    if (error) redirect("/admin");
    for (const p of data ?? []) people.push({ name: p.display_name as string | null, school: p.school as string | null, level: title.get((p.track as string | null) ?? "") ?? "Level not given", joined: p.created_at as string });
    if ((data?.length ?? 0) < 1000) break;
  }
  return { people, order: (tracks ?? []).map((t) => t.title as string) };
}
