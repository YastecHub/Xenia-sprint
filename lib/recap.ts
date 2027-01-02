/** "What it covers" for a test or clinical level: the lessons since the last one, each part with its opening sentence. */
const plain = (s: string) => s.replace(/!\[[^\]]*\]\([^)]*\)/g, " ").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\s+/g, " ").trim();

function opening(body: string) {
  for (const raw of body.split("\n")) {
    const l = plain(raw);
    if (!l || /^(#|\||>|!|[-*•]\s|\d+[.)]\s)/.test(l) || l.length < 40) continue;
    const s = l.match(/^.+?[.!?](?=\s|$)/)?.[0] ?? l;
    return s.length > 190 ? `${s.slice(0, 187).replace(/\s+\S*$/, "")}...` : s;
  }
  return "";
}

export type Recap = { n: number; title: string; parts: { title: string; line: string }[] };

export function recap(lessons: { id: string; title: string }[], sections: { lesson_id: string; title: string; body: string | null }[], from: number): Recap[] {
  return lessons.map((l, i) => ({ n: from + i, title: l.title, parts: sections.filter((s) => s.lesson_id === l.id).map((s) => ({ title: s.title.replace(/^\s*[\d.]+\s+/, ""), line: opening(s.body ?? "").replace(/\*\*|__|`/g, "") })) }));
}
