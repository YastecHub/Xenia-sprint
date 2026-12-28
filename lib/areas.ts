/** 100 level is shown by semester, and inside each semester by the three faculties of courses students know. */
export const AREAS = ["Biological", "Chemical", "Physical"] as const;
export type Area = (typeof AREAS)[number];
export const areaOf = (code: string): Area => (/^(BIO|ZOO)/.test(code) ? "Biological" : /^(CHM|PCY)/.test(code) ? "Chemical" : "Physical");
export const isHundred = (courses: { slug: string }[]) => courses.length > 0 && courses.every((c) => c.slug.startsWith("l100-"));
