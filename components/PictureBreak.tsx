"use client";

const CREW: [string, string][] = [
  ["bear", "Nice pace. Say the last answer back to yourself."], ["girl", "Picture it in your head before you go on."],
  ["cat", "Small steps add up. Keep going."], ["panda", "Breathe, then take the next few."],
  ["fox", "Which one was tricky? Remember it."], ["penguin", "You are getting through these."],
  ["frog", "Shake it off and jump back in."], ["koala", "Slow and steady sticks better."],
];

/** Figures already in the notes, so breaks can show them. */
export const notePictures = (bodies: string[]) => [...new Set(bodies.flatMap((b) => [...b.matchAll(/!\[[^\]]*\]\(\/media\/([A-Za-z0-9_-]+)\)/g)].map((m) => m[1])))];

/** A pause between cards or questions. It comes after an answer, never beside a question, so it gives nothing away early. */
export function PictureBreak({ n, pics = [], onNext }: { n: number; pics?: string[]; onNext: () => void }) {
  const fig = n % 2 === 1 && pics.length ? pics[((n - 1) / 2) % pics.length] : null;   // figure, then a character, and so on
  const [who, line] = CREW[n % CREW.length];
  return (<div className="space-y-3 text-center">
    <div className="text-xs font-black uppercase tracking-widest text-muted">Picture break</div>
    {fig
      /* eslint-disable-next-line @next/next/no-img-element */
      ? <img src={`/media/${fig}`} alt="A figure from your notes" className="mx-auto max-h-80 w-full rounded-2xl border-2 border-line bg-white object-contain p-2" />
      /* eslint-disable-next-line @next/next/no-img-element */
      : <><img src={`/mascot/cast/${who}.webp`} alt="" className="xs-bob mx-auto h-44 w-auto" /><p className="font-black">{line}</p></>}
    <button type="button" className="btn btn-theme w-full" onClick={onNext}>Continue</button>
  </div>);
}
