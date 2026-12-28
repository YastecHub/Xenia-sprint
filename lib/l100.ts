import data from "./l100.json";
import pics from "./l100Pics.json";

/** 100 level extras: a plain-words introduction for each lesson, and a video and a Short for each section. */
type L = [string, [string, string][], string[]];
type S = [[string, string, string][], [string, string] | null];
const D = data as unknown as { lessons: Record<string, L>; sections: Record<string, S> };

export function l100Lesson(code: string | undefined, lesson: string) {
  const x = D.lessons[`${code}|${lesson.toLowerCase()}`];
  return x ? { overview: x[0], concepts: x[1], objectives: x[2] } : null;
}

const vids = (s: S | undefined) => (s?.[0] ?? []).map(([id, title, channel]) => ({ id, title, channel }));

/** Every found video of a lesson, for the library. */
export const l100Videos = (code: string | undefined, lesson: string) => {
  const head = `${code}|${lesson.toLowerCase()}|`;
  return Object.keys(D.sections).filter((k) => k.startsWith(head)).flatMap((k) => vids(D.sections[k]).slice(0, 1));
};

/** Pictures the app already has, placed where a 100 level section talks about the same thing. */
const ART: [RegExp, string, string][] = [
  [/levels of (life|body)|body organisation/i, "ill-07396d53-l", "Cell, tissue, organ, system and person"],
  [/parts of the cell|eukaryotic cell$|cell behind/i, "ill-18dae45c-l", "A cell drawn as a busy factory"],
  [/plasma membrane|movement across membranes|^lipids/i, "ill-6faf8596-l", "Oil on water, a phospholipid and a membrane bilayer"],
  [/amino acid|protein structure$/i, "ill-882468a3", "General structure of an alpha amino acid"],
  [/^carbohydrates|food classes/i, "ill-2e86a1ad-l", "Food sources above one, two and many sugar units"],
  [/nervous system|nervous and sensory|neurone|the brain/i, "ill-242f506a-l", "A neuron"],
  [/spinal cord/i, "ill-359042d8-l", "A spinal nerve leaving the spinal cord"],
  [/heart/i, "ill-96e19b50-l", "The four chambers of the heart and the direction of flow"],
  [/blood and lymph|lymph|immunity/i, "ill-f6ed572d-l", "Lymph vessels and nodes"],
  [/joints/i, "ill-2dc4e674-l", "Three kinds of joint side by side"],
  [/^types of skeleton|bones|axial skeleton/i, "ill-a0820163-l", "Four bones of different shapes"],
  [/appendicular|girdle/i, "ill-54f2260c-l", "The shoulder girdle joints on the chest skeleton"],
  [/muscles? and|types of muscle|muscular|muscle contraction/i, "ill-7ec9c7b5-l", "Three kinds of muscle under magnification"],
  [/movement|locomotion/i, "ill-d7760269-l", "An arm bending with biceps and triceps"],
  [/tissues$|animal tissues|body tissues/i, "ill-c5f8c29a-l", "The four basic tissues under the microscope"],
  [/embryo|birth and after|embryonic development/i, "ill-dd2b398a-l", "Stages of development from fertilised egg to fetus"],
  [/body fluid|water balance|homeostasis/i, "ill-66c63a7a-l", "Body water shown as three containers"],
];

const PICS = pics as unknown as Record<string, [string, string]>;

type Sec = { id?: string; title: string; body: string; videos: { id: string; title: string; channel?: string }[] };

/** Fills a 100 level section with its video, its Short and, where one fits, a picture. */
export function l100Section<T extends Sec>(x: T, code: string, lesson: string, open: boolean, used: Set<string>): T {
  const s = D.sections[`${code}|${lesson.toLowerCase()}|${x.title.toLowerCase()}`];
  let body = x.body;
  const own = String(x.id ?? "").slice(0, 13);
  const put = (pic: string) => { const at = body.indexOf("## "); body = at < 0 ? `${body}\n\n${pic}` : `${body.slice(0, at)}${pic}\n\n${body.slice(at)}`; };
  if (!/!\[[^\]]*\]\(/.test(body) && PICS[own]) put(`![${x.title.replace(/[\[\]()"]/g, "")}](/media/lx-${own}${PICS[own][1] ? ` "${PICS[own][1]}"` : ""})`);
  else if (!/!\[[^\]]*\]\(/.test(body) && /^(BIO|ZOO|PCY)/.test(code)) {
    const a = ART.find(([re, id]) => re.test(x.title) && !used.has(id));
    if (a) { used.add(a[1]); put(`![${a[2]}](/media/${a[1]} "${a[2]}.")`); }
  }
  if (open && s?.[1] && !body.includes("@[short")) body = `${body}\n\n@[short](https://www.youtube.com/shorts/${s[1][0]} "${s[1][1].replace(/["()]/g, "")}")`;
  return { ...x, body, videos: x.videos.length ? x.videos : vids(s) };
}
