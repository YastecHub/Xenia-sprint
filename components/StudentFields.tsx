"use client";
export type Student = { level: string; matric: string; year: string };
const LEVELS = [["jamb", "UTME (JAMB)"], ["jupeb", "JUPEB / A-Level"], ["100", "100 Level"], ["200", "200 Level"]] as const;

export const studentReady = (s: Student) => !!s.level && (s.level === "jamb" || !!s.year) && /^[A-Za-z0-9/.-]{5,20}$/.test(s.matric.trim());
const NUMBER: Record<string, string> = { jamb: "UTME (JAMB) registration number", jupeb: "UTME or JUPEB registration number", "100": "Matric or registration number", "200": "Matric or JAMB (DE) registration number" };

/** Level, matric number and year of entry. Used at sign-up and by learners who joined before we asked. */
export function StudentFields({ value, onChange }: { value: Student; onChange: (v: Student) => void }) {
  const set = (p: Partial<Student>) => onChange({ ...value, ...p });
  const now = new Date().getFullYear();
  return (<div className="space-y-2">
    <select aria-label="Your level" className="input !text-lg" value={value.level} onChange={(e) => set({ level: e.target.value })}>
      <option value="" disabled>Choose your level</option>{LEVELS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
    {value.level && <input aria-label={NUMBER[value.level]} className="input uppercase" autoComplete="off" autoCapitalize="characters" maxLength={20} placeholder={NUMBER[value.level]} value={value.matric} onChange={(e) => set({ matric: e.target.value })} />}
    {(value.level === "100" || value.level === "200") && <p className="text-xs font-semibold text-muted">Enter your matric number. If you do not have one yet, enter your registration number.</p>}
    {value.level && value.level !== "jamb" && <>
      <select aria-label="Year of entry" className="input" value={value.year} onChange={(e) => set({ year: e.target.value })}>
        <option value="" disabled>Year of entry</option>{Array.from({ length: 8 }, (_, i) => now - i).map((y) => <option key={y} value={String(y)}>{y}</option>)}</select>
    </>}
    <p className="text-xs font-semibold text-muted">Only you and Xenia Sprint admins can see this number.</p>
  </div>);
}
