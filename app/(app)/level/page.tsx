import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/session";
import { loadJupeb } from "./load";
import { LevelChooser } from "./chooser";
import { enrolAll100 } from "@/lib/enrol100";

export const metadata = { title: "My level" };
export const maxDuration = 300;

async function choose(form: FormData) {
  "use server";
  const { sb, user } = await requireUser();
  const track = String(form.get("track"));
  const { error } = await sb.rpc("set_track", { p_track: track });
  if (!error && track === "100l") await enrolAll100(sb, user.id);
  if (!error) { revalidatePath("/", "layout"); redirect("/learn"); }
  redirect(`/level?problem=${encodeURIComponent(error.message.includes("too soon") ? "You have already changed level twice this month. It opens again next month." : "That level could not be opened.")}`);
}

async function load() {
  "use server";
  const { sb } = await requireUser();
  const { data: admin } = await sb.rpc("is_admin");
  if (!admin) return;
  // New lessons are only visible from inside their own level, so switch there first.
  const { error } = await sb.rpc("set_track", { p_track: "jupeb" });
  const problem = error ? error.message : await loadJupeb(sb);
  revalidatePath("/", "layout");
  redirect(problem ? `/level?problem=${encodeURIComponent(problem)}` : "/learn");
}

export default async function Level({ searchParams }: { searchParams: Promise<{ problem?: string }> }) {
  const { sb, user } = await requireUser();
  // The database only returns levels this account may use; hidden ones reach admins alone.
  const [{ data: tracks }, { data: me }] = await Promise.all([
    sb.from("tracks").select("id,title,open").order("position"),
    sb.from("profiles").select("track").eq("id", user.id).single(),
  ]);
  const [{ data: admin }, { problem }, { data: left }] = await Promise.all([sb.rpc("is_admin"), searchParams, sb.rpc("level_changes_left")]);
  return (
    <div className="max-w-xl mx-auto -mt-4 pb-4">
      <header className="set-top"><h1>My level</h1><Link href="/settings" className="set-done">DONE</Link></header>
      {problem && !admin && <p role="alert" className="px-1 pt-3 text-sm font-black text-red-600">{problem}</p>}
      <LevelChooser tracks={tracks ?? []} current={me?.track as string | undefined} admin={admin === true} left={typeof left === "number" ? left : 2} choose={choose} />
      {admin && (
        <form action={load} className="pt-5 space-y-2">
          <button className="w-full rounded-2xl bg-gold px-4 py-4 font-black text-black">LOAD AND PUBLISH JUPEB</button>
          <p className="px-1 text-sm font-bold opacity-60">Adds Biology, Chemistry, Physics and Mathematics from the textbooks. Takes about a minute. Tapping again only adds what is missing.</p>
          {problem && <p role="alert" className="px-1 text-sm font-black text-red-600">Stopped: {problem}</p>}
        </form>
      )}
    </div>
  );
}
