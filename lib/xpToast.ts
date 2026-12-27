/** Ask the pop-up to look for XP that was just earned. The pop-up itself shows what the database really paid, so it never shows XP that was not given. */
export function showXp(_amount?: number, _label?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event("xs-xp-check"));
  setTimeout(() => window.dispatchEvent(new Event("xs-xp-check")), 1800);
}
/** A small message in the same pop-up, for when no XP was added. */
export function showXpNote(label: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("xs-xp", { detail: { amount: 0, label } }));
}
