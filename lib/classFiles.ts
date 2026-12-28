import rows from "./classFiles.json";

/** Class files of the other 200 level programmes: [track, module code, topic, sort, Drive id, title]. */
const FILES = rows as [string, string, string, number, string, string][];
export const CLASS_IDS = new Set(FILES.map((r) => r[4]));
export const classFiles = (track: string, code: string) =>
  FILES.filter((r) => r[0] === track && r[1] === code).map((r) => ({ kind: "slides", drive_id: r[4], title: r[5], topic: r[2], sort: r[3], keywords: "", blurb: null as string | null, channel: null as string | null }));
