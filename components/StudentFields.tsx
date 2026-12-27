"use client";
export type Student = { level: string; matric: string; year: string };
const LEVELS = [["jamb", "JAMB"], ["jupeb", "JUPEB / A-Level"], ["100", "100 Level"], ["200", "200 Level"]] as const;

export const studentReady = (s: Student) => !!s.level && (s.level === "jamb" || !!s.year) && ((s.level !== "100" && s.level !== "200") || /^[A-Za-z0-9/.-]{5,20}$/.test(s.matric.trim()));

/** Level, matric number and year of entry. Used at sign-up and by learners who joined before we asked. */
export function StudentFields({ value, onChange }: { value: Student; onChange: (v: Student) => void }) {
  const set = (p: Partial<Student>) => onChange({ ...value, ...p });
  const now = new Date().getFullYear();
  return (<div className="space-y-2">
    <select aria-label="Your level" className="input !text-lg" value={value.level} onChange={(e) => set({ level: e.target.value })}>
      <option value="" disabled>Choose your level</option>{LEVELS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
    {value.level && value.level !== "jamb" && <>
      <input aria-label="Matric number" className="input uppercase" autoComplete="off" autoCapitalize="characters" maxLength={20} placeholder={value.level === "jupeb" ? "Matric or registration number (if you have one)" : "Matric number"} value={value.matric} onChange={(e) => set({ matric: e.target.value })} />
      <select aria-label="Year of entry" className="input" value={value.year} onChange={(e) => set({ year: e.target.value })}>
        <option value="" disabled>Year of entry</option>{Array.from({ length: 8 }, (_, i) => now - i).map((y) => <option key={y} value={String(y)}>{y}</option>)}</select>
    </>}
    <p className="text-xs font-semibold text-muted">Only you and Xenia Sprint admins can see your matric number.</p>
  </div>);
}
