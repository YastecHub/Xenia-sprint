export type PlanId = "bronze" | "silver" | "gold" | "diamond";
/** Plan names and lengths. Prices come from the database (my_plan), which also knows who gets the class rate. */
export const PLANS: { id: PlanId; name: string; months: number; save?: string; c1: string; c2: string }[] = [
  { id: "bronze", name: "Bronze", months: 1, c1: "#F0B27A", c2: "#B9692F" },
  { id: "silver", name: "Silver", months: 3, save: "Save 12%", c1: "#F4F6FA", c2: "#B8C0CC" },
  { id: "gold", name: "Gold", months: 6, save: "Save 15%", c1: "#FFE68A", c2: "#F2B800" },
  { id: "diamond", name: "Diamond", months: 12, save: "Save 18%", c1: "#E2F9FF", c2: "#5ED3F3" },
];
export type MyPlan = {
  state: "staff" | "off" | "trial" | "active" | "locked"; ends: string | null; days_left: number; plan: PlanId | null; auto_renew: boolean;
  card: { brand: string | null; last4: string | null; exp: string | null } | null; class_rate: boolean; ref_off?: number; prices: Record<PlanId, number>;
};

/** January to March 2027: everyone is on the class rate (see _class_rate). The printed invite prices follow it. */
export const invitePrices = () => Date.now() < Date.parse("2027-04-01T00:00:00+01:00") ? { month: "₦800", first: "₦640" } : { month: "₦1,600", first: "₦1,280" };
