import { gunzipSync } from "node:zlib";
import type { SupabaseClient } from "@supabase/supabase-js";

type Row = Record<string, unknown>;
const TABLES = [
  ["courses", "courses", "id", 50], ["modules", "modules", "id", 50], ["lessons", "lessons", "id", 100],
  ["sections", "lesson_sections", "id", 100], ["cards", "flashcards", "id", 600], ["questions", "questions", "id", 300],
  ["options", "question_options", "id", 800], ["answers", "question_answers", "question_id", 500],
] as const;

/** Adds a content file's drafts with the signed-in admin's own access. Rows already there are left alone. */
export async function loadFile(sb: SupabaseClient, gz: Buffer, level: string): Promise<string | null> {
  let seed: Record<string, Row[]>;
  try { seed = JSON.parse(gunzipSync(gz, { maxOutputLength: 60_000_000 }).toString()); } catch { return "that is not a content file"; }
  if (!Array.isArray(seed.courses) || seed.courses.some((c) => c.track !== level)) return "that file is for a different level";
  for (const [key, table, id, size] of TABLES) {
    const rows = (seed[key] ?? []).map((r) => (r.status ? { ...r, status: "draft" } : r));
    for (let i = 0; i < rows.length; i += size) {
      const { error } = await sb.from(table).upsert(rows.slice(i, i + size), { onConflict: id, ignoreDuplicates: true });
      if (error) return `${table}: ${error.message}`;
    }
  }
  return null;
}
