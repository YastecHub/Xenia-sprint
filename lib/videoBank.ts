import bank from "./videoBank.json";
import { l100Videos } from "./l100";

type Vid = { id: string; title: string; channel?: string };
const BANK = bank as unknown as Record<string, [string, string, string][]>;

/** YouTube lectures found for a lesson, keyed by module code and lesson title. */
export const bankVideos = (code: string | undefined, lesson: string): Vid[] => {
  const own = BANK[`${code}|${lesson.toLowerCase()}`];
  return own ? own.map(([id, title, channel]) => ({ id, title, channel })) : l100Videos(code, lesson);
};

/** Lessons that carry no videos of their own get the found ones, shared out in order across the sections. */
export function withBank<T extends { videos: Vid[] }>(sections: T[], code: string | undefined, lesson: string): T[] {
  if (!sections.length || sections.some((s) => s.videos.length)) return sections;
  const v = bankVideos(code, lesson);
  return sections.map((s, i) => ({ ...s, videos: v.filter((_, j) => j % sections.length === i) }));
}
