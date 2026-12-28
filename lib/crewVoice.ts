// Permanent character voices: one recorded line per character in /public/meet. Plays one voice at a time and respects the app's sound setting.
let cur: HTMLAudioElement | null = null;
let last = 0;
export function speakCrew(id: string, opts: { force?: boolean; onEnd?: () => void } = {}) {
  if (typeof window === "undefined") return;
  try {
    if (!opts.force && localStorage.getItem("xs-sfx") === "off") return;
    const now = Date.now(); if (!opts.force && now - last < 900) return; last = now;
    cur?.pause();
    const a = new Audio(`/meet/${id}.mp3`); cur = a; if (opts.onEnd) a.onended = opts.onEnd;
    void a.play().catch(() => opts.onEnd?.());
  } catch { /* sound is optional */ }
}
export function stopCrew() { try { cur?.pause(); } catch { /* ignore */ } }
