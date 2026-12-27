import { BRAND } from "@/lib/brand";

/** The motto with a small bee flying beside it. */
export function Motto({ className = "" }: { className?: string }) {
  return (
    <p className={`motto ${className}`}>
      <span>{BRAND.tagline}</span>
      <svg className="motto-bee" viewBox="0 0 64 48" width="40" height="30" aria-hidden>
        <path d="M2 40c6 2 9-2 8-6s-6-2-3 2 10 3 14-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeDasharray="1 5" opacity=".55" />
        <g className="motto-wing"><ellipse cx="32" cy="14" rx="8" ry="12" transform="rotate(-28 32 14)" fill="#dff1ff" stroke="#111" strokeWidth="2" /></g>
        <g className="motto-wing late"><ellipse cx="43" cy="13" rx="7" ry="11" transform="rotate(18 43 13)" fill="#dff1ff" stroke="#111" strokeWidth="2" /></g>
        <path d="M20 30l-7 1 7 4z" fill="#111" />
        <ellipse cx="34" cy="31" rx="15" ry="11" fill="#FFC800" stroke="#111" strokeWidth="2.5" />
        <path d="M28 21.5c-3 6-3 13 0 19M37 20.5c-3 7-3 14 0 21" fill="none" stroke="#111" strokeWidth="4" />
        <circle cx="50" cy="29" r="9" fill="#FFC800" stroke="#111" strokeWidth="2.5" />
        <circle cx="53" cy="27" r="2.3" fill="#111" />
        <path d="M51 33q3 2 6-1M50 21q0-7 5-9M55 22q3-5 7-4" fill="none" stroke="#111" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </p>
  );
}
