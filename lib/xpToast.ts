/** Tell the app that XP was just earned, so the pop-up shows it. */
export function showXp(amount: number, label: string) {
  if (typeof window === "undefined" || !(amount > 0)) return;
  window.dispatchEvent(new CustomEvent("xs-xp", { detail: { amount, label } }));
}
/** A small message in the same pop-up, for when no XP was added. */
export function showXpNote(label: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("xs-xp", { detail: { amount: 0, label } }));
}
