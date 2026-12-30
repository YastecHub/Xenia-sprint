/** 100 level is shown by semester, and inside each semester by the three faculties of courses students know. */
export const AREAS = ["Biological", "Chemical", "Physical"] as const;
export type Area = (typeof AREAS)[number];
export const areaOf = (code: string): Area => (/^(BIO|ZOO|ANA|PHS)/.test(code) ? "Biological" : /^(CHM|PCY|BCH)/.test(code) ? "Chemical" : "Physical");
/** True when the learner's own level is 100 level. Lists put own-level courses first, so subjects added from elsewhere do not change the layout. */
export const isHundred = (courses: { slug: string }[]) => courses.length > 0 && courses[0].slug.startsWith("l100-");
