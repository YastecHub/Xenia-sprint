/** The badge over a test (a ticked answer sheet) or a JAMB mock (an exam stopwatch). Clinical levels keep their shield. */
export function CheckIcon({ mock, id }: { mock?: boolean; id: string }) {
  const gold = `ck-g-${id}`;
  return (<svg className="clin-flag" viewBox="0 0 48 56" aria-hidden>
    <defs><linearGradient id={gold} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF1A8" /><stop offset=".45" stopColor="#FFC93C" /><stop offset="1" stopColor="#C98A00" /></linearGradient></defs>
    {mock ? <>
      <rect x="19" y="2" width="10" height="7" rx="2" fill={`url(#${gold})`} stroke="#8A5A00" strokeWidth="1.5" />
      <path d="M37 11.500 42 16.500" stroke="#8A5A00" strokeWidth="5" strokeLinecap="round" /><path d="M37 11.500 42 16.500" stroke="#FFC93C" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="24" cy="31" r="22" fill={`url(#${gold})`} stroke="#8A5A00" strokeWidth="1.5" />
      <circle cx="24" cy="31" r="16" fill="#fff" />
      <path d="M24 31V15a16 16 0 0 1 13.9 24z" fill="#FF6B4A" />
      <path d="M24 31V20M24 31l8 5" stroke="#17171C" strokeWidth="3" strokeLinecap="round" /><circle cx="24" cy="31" r="3" fill="#17171C" />
    </> : <>
      <rect x="5" y="7" width="38" height="47" rx="6" fill={`url(#${gold})`} stroke="#8A5A00" strokeWidth="1.5" />
      <rect x="10" y="14" width="28" height="35" rx="3" fill="#fff" />
      <rect x="16" y="3" width="16" height="10" rx="3" fill="#6B7280" stroke="#374151" strokeWidth="1.5" />
      {[23, 33, 43].map((y, i) => <g key={y}>{i < 2 ? <path d={`M14 ${y}l3 3 5-6`} fill="none" stroke="#3FAE00" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /> : <circle cx="17.500" cy={y} r="3" fill="none" stroke="#9CA3AF" strokeWidth="2" />}<path d={`M26 ${y}h8`} stroke="#9CA3AF" strokeWidth="3" strokeLinecap="round" /></g>)}
    </>}
  </svg>);
}
