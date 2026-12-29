"use client";
import { supabaseBrowser } from "@/lib/supabase/client";
import type { Answered, XGrade } from "@/app/(app)/actions";

/* Quiz checks go straight from the phone to the database. Going through the server first (phone to London to the
   database, plus a page re-render) made the Check button hang for many seconds on slow networks. */
type Res = { data?: Answered; error?: string; outOfHearts?: boolean };
const NET = /failed to fetch|network|load failed|fetch failed|timed? ?out/i;
const wrap = (data: unknown, error: { message: string } | null): Res =>
  error ? { error: NET.test(error.message) ? "No connection. Check your internet and tap Check again." : error.message, outOfHearts: error.message.includes("out of hearts") } : { data: data as Answered };
/** A dropped connection is retried a few times before the learner ever sees an error. */
async function again<T extends { error: { message: string } | null }>(go: () => PromiseLike<T>): Promise<T> {
  let r = await go();
  for (let i = 1; i <= 3 && r.error && NET.test(r.error.message); i++) { await new Promise((ok) => setTimeout(ok, 400 * i)); r = await go(); }
  return r;
}

export async function quizAnswerFast(lessonId: string, questionId: string, optionId: string): Promise<Res> {
  const { data, error } = await again(() => supabaseBrowser().rpc("quiz_answer", { p_lesson: lessonId, p_question: questionId, p_option: optionId }));
  return wrap(data, error);
}
export async function quizTimeoutFast(lessonId: string, questionId: string): Promise<Res> {
  const { data, error } = await again(() => supabaseBrowser().rpc("quiz_timeout", { p_lesson: lessonId, p_question: questionId }));
  return wrap(data, error);
}
export async function gradeXFast(questionId: string, response: unknown): Promise<XGrade | null> {
  const { data } = await again(() => supabaseBrowser().rpc("grade_x", { p_question: questionId, p_resp: response as never }));
  return (data as XGrade | null) ?? null;
}
export async function sectionCheckFast(questionId: string, optionId: string) {
  const { data } = await supabaseBrowser().rpc("check_answer", { p_question: questionId, p_option: optionId });
  return (data as import("@/app/(app)/actions").Checked | null) ?? null;
}
export async function practiceAnswerFast(questionId: string, optionId: string | null) {
  const { data } = await supabaseBrowser().rpc("practice_answer", { p_question: questionId, p_option: optionId });
  return (data as import("@/app/(app)/actions").PracticeResult | null) ?? null;
}
