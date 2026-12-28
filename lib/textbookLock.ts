import type { SupabaseClient } from "@supabase/supabase-js";
import { BOOKS, HISTO_BOOKS, BOOK_PAGES } from "@/lib/ownSlides";
import { DRIVE_COPIES } from "@/lib/driveCopies";

/** Textbooks are locked for everyone except admins. Set to false to open them again (and drop the textbook_lock policy). */
export const TEXTBOOKS_LOCKED = true;

export async function textbooksHidden(sb: SupabaseClient) {
  return TEXTBOOKS_LOCKED && (await sb.rpc("is_admin")).data !== true;
}

/** Published textbooks that were filed as slides. They are held back everywhere a slide can appear. */
export const HELD_BOOKS = new Set<string>(["1Ij3shDBeFTMjKBSje65Ypr3B4ZUpKHRz", "1EPLu8O9EPwiCYW3ljopSW_CjgqD1HNkS",
  // Book chapters, the maths manual and printed past-question books, found in a check of every slide file.
  "1hHixa2uKHoqcH-ahyKULa0N2BtQM0SbK",
  "15pTZV7D39yJV_ee7lJiS0ikiiiOHlIvf",
  "1nc-uqGEti_AHaNJXe2pCnMQA7_8sIXhD",
  "1yclXuEjYdReCR6QsBK8JG9KlsqDH4FSe",
  "1jiaXot1PTyYPrkZ4WmBqgibumuuRDhs0",
  "1ckHq3Pd5KFwxUCV2WgZ8a12UmLvElh1d",
  "1aWUYj2bNVmhTJg6cYaS42M46lQaIiCzo",
  "1guuxAYhvbQR0h4QbWEID0Xxb3TpnIL_l",
  "1LBV14pz05Z8EvZIm7lxIgnGMidNvdbVY",
  "15DN5ASTZCEmcPl3bPPCLSd9RM_k0sLZf",
  "1HYdHa2AoxzbW6yG3Ud6k1iOo4JziMEWs",
  "1ia8nZuML588lS606VyjpEqoqSvKkbyDT"]);

const KNOWN = new Set<string>([...Object.values(BOOKS).flat().map((b) => b.id), ...Object.values(HISTO_BOOKS).map((b) => b.id), ...Object.keys(BOOK_PAGES), ...HELD_BOOKS]);
for (const [from, to] of Object.entries(DRIVE_COPIES)) if (KNOWN.has(from)) KNOWN.add(to);

/** True when this file is a textbook and this user may not open it. */
export async function textbookLocked(sb: SupabaseClient, id: string) {
  if (!(await textbooksHidden(sb))) return false;
  if (KNOWN.has(id)) return true;
  const { data } = await sb.from("lesson_sections").select("id").contains("slides", JSON.stringify([{ id, kind: "textbook" }])).limit(1);
  return !!data?.length;
}
