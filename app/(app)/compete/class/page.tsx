import { Mascot, pickChar } from "@/components/Mascot";
import { requireUser, getStats } from "@/lib/session";
import { ClassBoardView } from "@/components/ClassBoardView";
import { JoinCreateButtons } from "@/components/JoinCreateButtons";
import { Bee } from "@/components/Bee";
import { JoinClass } from "@/components/JoinClass";

export const metadata = { title: "Class" };
export default async function ClassBoard({ searchParams }: { searchParams: Promise<{ join?: string }> }) {
  const { join } = await searchParams;
  const { profile } = await requireUser();
  const code = join && /^[A-Za-z0-9_.!@#$%&*+=-]{4,20}$/.test(join) ? join.toUpperCase() : "";
  // A class invite link lands here: the class card, and one button to join.
  const invite = code ? <section className="card space-y-3">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={`/og/class?c=${encodeURIComponent(code)}`} alt="" width={1200} height={630} className="w-full h-auto rounded-2xl" />
    <JoinClass bare switching={Boolean(profile.cohort_id)} initial={code} />
  </section> : null;
  const st = await getStats();
  if (!profile.cohort_id) return (
    <div className="space-y-4 text-center">
      {invite}
      <Mascot name={pickChar("class/page.tsx1")} size={110} />
      <h1 className="text-2xl">Class</h1>
      <p className="text-muted font-semibold">You are learning on your own, and that is fine. You have <b className="text-ink">{st?.total_xp ?? 0} XP</b> so far. Leaderboards compare you with your classmates, so join a class to see them.</p>
      <JoinCreateButtons />
    </div>);
  return (<div className="space-y-5">
    {invite}
    <JoinCreateButtons compact />
    <ClassBoardView />
  </div>);
}
