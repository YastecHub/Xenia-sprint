import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/session";
import { SubmitButton } from "@/components/SubmitButton";
import { StudentPreview } from "@/components/StudentPrompt";

export const metadata = { title: "Students" };
export const dynamic = "force-dynamic";
type Row = { id: string; name: string; level: string; matric: string | null; year: number | null; verified: boolean };
const LEVEL: Record<string, string> = { jamb: "UTME", jupeb: "JUPEB", "100": "100 Level", "200": "200 Level" };

async function verify(form: FormData) {
  "use server";
  const { sb } = await requireUser();
  await sb.rpc("admin_student_verify", { p_user: String(form.get("id")), p_ok: form.get("ok") === "1" });
  revalidatePath("/admin/students");
}

export default async function Students() {
  const { sb, isAdmin } = await requireUser();
  if (!isAdmin) redirect("/admin");
  const rows = ((await sb.rpc("admin_students")).data as Row[] | null) ?? [];
  return (<>
    <h1 className="text-2xl font-black">Students</h1>
    <p className="text-sm font-bold text-muted">The level questions are switched off for students.</p>
    <StudentPreview />
    <p className="text-sm font-bold text-muted">{rows.length} have told us their level. Check each matric number against your class list, then confirm it.</p>
    {rows.map((r) => (
      <form key={r.id} action={verify} className="card flex items-center gap-3">
        <input type="hidden" name="id" value={r.id} /><input type="hidden" name="ok" value={r.verified ? "0" : "1"} />
        <div className="min-w-0 flex-1"><p className="font-black">{r.name}</p>
          <p className="text-sm font-bold text-muted break-all">{LEVEL[r.level] ?? r.level}{r.matric ? ` · ${r.matric}` : ""}{r.year ? ` · entered ${r.year}` : ""}</p></div>
        <SubmitButton busy="Saving" className="adm-btn shrink-0">{r.verified ? "Confirmed. Undo" : "Confirm"}</SubmitButton>
      </form>))}
  </>);
}
