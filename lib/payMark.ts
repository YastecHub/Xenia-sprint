const KEY = "xs-paying", ASKED = "xs-pay-asked", HOUR = 3_600_000;
const read = (k: string) => { try { return Number(localStorage.getItem(k) ?? 0); } catch { return 0; } };
const write = (k: string) => { try { localStorage.setItem(k, String(Date.now())); } catch { /* private window */ } };

/** Call just before sending someone to pay. For two days after, the app keeps checking whether that payment arrived. */
export const markPaying = () => write(KEY);
/** Checks often after a payment was started on this phone; otherwise twice a day is enough, because the nightly job checks every open payment too. */
export function shouldRecheck() {
  if (Date.now() - read(KEY) < 48 * HOUR) return true;
  if (Date.now() - read(ASKED) < 12 * HOUR) return false;
  write(ASKED); return true;
}
