/** Hand-drawn colour badges for the monthly awards. */
const W = "#fff", G = "#FFE066", D = "#1d1d1f";
const ART: Record<string, [string, string, React.ReactNode]> = {
  referrer: ["#FF5C9A", "#D93A78", <><circle cx="19" cy="18" r="7" fill={W} /><path d="M7 37c0-8 5.500-12 12-12s12 4 12 12z" fill={W} /><circle cx="33" cy="20" r="5" fill={W} opacity=".65" /><path d="M32 27c6 0 10 3.500 10 10h-8c0-4-1-7.500-4-9z" fill={W} opacity=".65" /><circle cx="37" cy="11" r="7" fill={G} /><path d="M37 7.500v7M33.500 11h7" stroke={D} strokeWidth="2.400" strokeLinecap="round" /></>],
  sharpshooter: ["#FF5A4E", "#D43A30", <><circle cx="22" cy="26" r="15" fill={W} /><circle cx="22" cy="26" r="10" fill="#FF5A4E" /><circle cx="22" cy="26" r="5" fill={W} /><path d="M22 26 39 9" stroke={D} strokeWidth="3" strokeLinecap="round" /><path d="m35 7 2 6 6 2 2-5-5-0.500-.5-4.500z" fill={G} /></>],
  marathoner: ["#FF9600", "#D67500", <><rect x="20" y="5" width="8" height="5" rx="1.500" fill={W} /><circle cx="24" cy="27" r="16" fill={W} /><path d="M24 17c1 6 8 7 8 14a8 8 0 0 1-16 0c0-3 1.500-5 3.500-6.500 0 2 1 3 2 3.500-.5-4 .5-8 2.500-11z" fill="#FF9600" /><path d="M24 29c2 2.500 3.500 3.500 3.500 6a3.500 3.500 0 0 1-7 0c0-2.500 2-3.500 3.500-6z" fill={G} /></>],
  explorer: ["#1CB0F6", "#0F86C2", <><circle cx="24" cy="24" r="17" fill={W} /><circle cx="24" cy="24" r="13" fill="#D6F1FE" /><path d="m33 15-6 12-6-6z" fill="#FF4B4B" /><path d="m15 33 6-12 6 6z" fill="#3C4A63" /><circle cx="24" cy="24" r="2.500" fill={G} /></>],
  speedster: ["#A560FF", "#8140D6", <><path d="M29 5 14 27h9l-4 16 17-24h-10z" fill={G} stroke={W} strokeWidth="2" strokeLinejoin="round" /><path d="M6 17h9M4 24h8M7 31h7M36 31h7M34 37h6" stroke={W} strokeWidth="3" strokeLinecap="round" /></>],
  anatomy: ["#00B894", "#008F73", <><g fill={W} transform="rotate(-40 24 24)"><rect x="12" y="20" width="24" height="8" /><circle cx="11" cy="19" r="6" /><circle cx="11" cy="29" r="6" /><circle cx="37" cy="19" r="6" /><circle cx="37" cy="29" r="6" /></g></>],
  physiology: ["#FF4B6E", "#D4294D", <><path d="M24 41C11 33 6 26 6 18.500 6 13 10 9 15.500 9c3.500 0 6.500 2 8.500 5 2-3 5-5 8.500-5C38 9 42 13 42 18.500 42 26 37 33 24 41z" fill={W} /><path d="M8 24h9l3-7 5 13 4-9 2 3h9" fill="none" stroke="#FF4B6E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></>],
  biochemistry: ["#4C6EF5", "#3450C4", <><path d="M19 7h10v3h-2v9l10 17c1.500 3-.5 6-4 6H15c-3.500 0-5.500-3-4-6l10-17v-9h-2z" fill={W} /><path d="M16 29h16l4.500 8c1 2-.3 3.500-2.500 3.500H14c-2.200 0-3.500-1.500-2.500-3.500z" fill="#58CC02" /><circle cx="21" cy="35" r="2.500" fill={W} /><circle cx="28" cy="33" r="1.800" fill={W} /><circle cx="38" cy="12" r="4" fill={G} /><circle cx="42" cy="22" r="2.500" fill={G} /><path d="m38 12 4 10" stroke={G} strokeWidth="2" /></>],
};
export function AwardIcon({ award, size = 48 }: { award: string; size?: number }) {
  const [c, shade, art] = ART[award] ?? ART.explorer;
  return (<svg width={size} height={size} viewBox="0 0 48 52" aria-hidden style={{ flex: "none" }}>
    <rect y="4" width="48" height="48" rx="14" fill={shade} /><rect width="48" height="48" rx="14" fill={c} />{art}</svg>);
}
