import { requireUser } from "@/lib/session";
import { loadJoined } from "@/lib/schoolsData";
import { buildReport } from "@/lib/schoolsReport";
import { schoolsPdf } from "@/lib/schoolsPdf";

export const dynamic = "force-dynamic";

export async function GET() {
  // A route does not run the admin layout, so the staff check is made here.
  const { isStaff } = await requireUser();
  if (!isStaff) return new Response("Not allowed", { status: 403 });
  const { people, order } = await loadJoined();
  const bytes = await schoolsPdf(buildReport(people, order));
  const date = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" });
  return new Response(Buffer.from(bytes), { headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="xenia-schools-${date}.pdf"`, "Cache-Control": "private, no-store" } });
}
