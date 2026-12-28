import { requireUser } from "@/lib/session";
import { PeopleManager } from "@/components/PeopleManager";

export const metadata = { title: "People" };
export default async function People() {
  const { sb, user, isAdmin, roles } = await requireUser();
  if (!isAdmin) return <div className="card">Administrators only.</div>;
  const isSuper = roles.includes("super_admin");
  const [{ data: people }, { data: roleRows }, { data: cohorts }, { data: members }] = await Promise.all([
    sb.from("profiles").select("id,display_name,username,avatar,status,cohort_id,school,created_at").order("created_at", { ascending: false }).limit(1000),
    sb.from("user_roles").select("user_id,role"), sb.from("cohorts").select("id,name"), sb.from("class_members").select("user_id,cohort_id")]);
  type PI = { state: string; plan: string | null; ends: string | null; class: boolean; paid_naira: number };
  const plans = (isSuper ? ((await sb.rpc("admin_plans")).data ?? {}) : {}) as Record<string, PI>;   // money is for the super admin only
  const planText = (i?: PI) => {
    if (!i || i.state === "staff") return null;
    const end = i.ends ? new Date(i.ends).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" }) : "";
    const what = i.state === "paid" ? `${(i.plan ?? "").replace(/^./, (c) => c.toUpperCase())} plan until ${end}` : i.state === "trial" ? `Free trial until ${end}` : i.state === "locked" ? "Locked, not paid" : "Free for now";
    return `${what}${i.class ? " · class rate" : ""}${i.paid_naira ? ` · paid N${i.paid_naira.toLocaleString("en-GB")}` : ""}`;
  };
  const contacts = ((await sb.rpc("admin_contacts")).data ?? {}) as Record<string, { email: string | null; phone: string | null; names?: string[] }>;
  const inv = ((await sb.rpc("admin_invite_counts")).data ?? {}) as Record<string, { invited: number; paid: number }>;
  const cohortName = new Map((cohorts ?? []).map((c) => [c.id as string, c.name as string]));
  return (<>
    <h1 className="text-2xl font-black">People</h1>
    <section className="space-y-3"><h2 className="font-black">Users ({people?.length ?? 0})</h2>
      <p className="text-xs text-muted font-semibold">Tap a person to manage them. Admin and super-admin roles can only be granted by a super admin.</p>
      <PeopleManager isSuper={isSuper} people={(people ?? []).map((p) => ({ id: p.id, invited: inv[p.id as string]?.invited ?? 0, invitedPaid: inv[p.id as string]?.paid ?? 0, plan: planText(plans[p.id as string]), username: (p.username as string | null) ?? null, names: (contacts[p.id as string]?.names ?? []).filter((n) => n !== p.display_name), email: contacts[p.id as string]?.email ?? null, phone: contacts[p.id as string]?.phone ?? null, name: p.display_name as string, avatar: (p as { avatar?: string | null }).avatar ?? null, status: p.status as string, cohort: cohortName.get(p.cohort_id as string) ?? null, roles: (roleRows ?? []).filter((r) => r.user_id === p.id).map((r) => r.role as string), me: p.id === user.id, school: ((p as { school?: string | null }).school ?? null), classes: Array.from(new Set([...(members ?? []).filter((m) => m.user_id === p.id).map((m) => cohortName.get(m.cohort_id as string)), cohortName.get(p.cohort_id as string)].filter(Boolean) as string[])) }))} /></section></>);
}
