import type { SupabaseClient } from "@supabase/supabase-js";
import { OWN_DECKS } from "@/lib/ownSlides";
import type { HandData } from "@/lib/handNotes";
import { splitBody } from "@/lib/splitBody";
import { NOTE_FIGURES } from "@/lib/noteFigures";

type Row = { id: string; lesson_id: string; title: string; body: string | null; summary: string | null; lessons: { title: string; thumb: string | null; modules: { code: string } } };
const COLS = "id,lesson_id,title,body,summary,lessons!inner(title,thumb,modules!inner(code))";

// Small drawn tiles and covers are not reference pictures.
const PLAIN = /^(mod|bt|sc|p|q|b203|bch203|bch205|b|pdf)-/;
const words = (t: string) => new Set(t.toLowerCase().match(/[a-z]{4,}/g) ?? []);

async function shape(sb: SupabaseClient, s: Row): Promise<HandData> {
  const [{ data: f }, { data: dc }] = await Promise.all([
    sb.from("flashcards").select("front,back,image").eq("section_id", s.id).eq("hidden", false).order("position").limit(200),
    sb.from("diagram_cards").select("title,labeled").eq("lesson_id", s.lesson_id).order("position").limit(60),
  ]);
  const cards = (f ?? []) as { front: string; back: string; image: string | null }[];
  // The lesson's labelled diagrams that share the most words with this section come first.
  const about = words(`${s.title} ${s.body ?? ""}`);
  const drawn = ((dc ?? []) as { title: string; labeled: string }[]).map((x) => ({ x, n: [...words(x.title)].filter((w) => about.has(w)).length }))
    .sort((a, b) => b.n - a.n).filter((r, i) => r.n > 0 || i < 1).slice(0, 3).map((r) => ({ name: r.x.labeled, caption: r.x.title }));
  // Figures drawn for this very section come first (key: module|lesson|section title), then the lesson's own.
  const made = [...(NOTE_FIGURES[`${s.lessons.modules.code}|${s.lessons.title}|${s.title}`] ?? []), ...(NOTE_FIGURES[`${s.lessons.modules.code}|${s.lessons.title}`] ?? [])];
  const seen = new Set([...made, ...drawn].map((p) => p.name));
  const fromCards = cards.filter((c) => c.image && !PLAIN.test(c.image) && !seen.has(c.image) && seen.add(c.image)).slice(0, 3)
    .map((c) => ({ name: c.image as string, caption: c.back.length <= 70 ? c.back : c.front.length <= 70 ? c.front : "" }));
  return { module: s.lessons.modules.code, lesson: s.lessons.title, title: s.title, body: s.body ?? "", summary: s.summary ?? "", cards, hero: s.lessons.thumb ?? undefined, pictures: [...made, ...drawn, ...fromCards] };
}

/** The figures written into a section's text. */
const figures = (body: string) => [...body.matchAll(/!\[(?:Figure:\s*)?([^\]]*)\]\(\/media\/([a-z0-9-]+)\)/g)].map((m) => ({ name: m[2], caption: m[1] }));

export async function loadSection(sb: SupabaseClient, sectionId: string, [k, n]: [number, number] = [1, 1]): Promise<HandData | null> {
  const { data } = await sb.from("lesson_sections").select(COLS).eq("id", sectionId).maybeSingle();
  if (!data) return null;
  const d = await shape(sb, data as unknown as Row);
  if (n < 2) return { ...d, pictures: [...figures(d.body), ...(d.pictures ?? [])].slice(0, 8) };
  const body = splitBody(d.body, n)[k - 1] ?? "";
  // Flashcard questions and the labelled diagrams close the last part, so nothing is shown twice.
  return { ...d, title: `${d.title} (part ${k} of ${n})`, body, summary: k === 1 ? d.summary : "", cards: k === n ? d.cards : [], pictures: [...figures(body), ...(k === 1 ? d.pictures ?? [] : [])].slice(0, 8) };
}

/** The section a written deck was made from, or for a ready-made deck the whole of its lesson, so that every note is drawn the same way.
 *  Null keeps the ready-made file (no matching lesson). */
export async function loadDeck(sb: SupabaseClient, id: string): Promise<HandData | null> {
  const d = OWN_DECKS.find((x) => x.id === id);
  if (!d) return null;
  const like = (t: string) => t.replace(/[\\%_]/g, "\\$&");
  if (d.sub.startsWith("Written notes") && d.module !== "PHS 201a") {
    const { data } = await sb.from("lesson_sections").select(COLS).ilike("title", like(d.title)).eq("lessons.modules.code", d.module).limit(5);
    const rows = (data ?? []) as unknown as Row[];
    const s = rows.find((r) => r.lessons.title.toLowerCase() === d.topic.toLowerCase()) ?? (rows.length === 1 ? rows[0] : null);
    if (s) return shape(sb, s);
  }
  const { data } = await sb.from("lesson_sections").select(COLS).ilike("lessons.title", like(d.topic)).eq("lessons.modules.code", d.module).order("position").limit(12);
  const rows = ((data ?? []) as unknown as Row[]).filter((r) => (r.body ?? "").trim().length > 0);
  if (!rows.length || rows.some((r) => r.lesson_id !== rows[0].lesson_id)) return null;
  const parts = await Promise.all(rows.map((r) => shape(sb, r)));
  // Each section keeps its own headings under its title.
  const body = rows.map((r) => `## ${r.title}\n${(r.body ?? "").replace(/^#+\s*(introduction|overview)\s*$/gim, "")}`).join("\n\n");
  const pictures = [...figures(body), ...parts.flatMap((p) => p.pictures ?? [])].filter((p, i, all) => all.findIndex((q) => q.name === p.name) === i).slice(0, 8);
  return { ...parts[0], title: d.title, body, summary: rows[0].summary ?? "", cards: parts.flatMap((p) => p.cards).slice(0, 60), pictures };
}
