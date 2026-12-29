"use client";
import { useEffect, useState } from "react";

/** One quiet line: days left to win this month. Prizes count from January 2027. */
export function MonthLeft() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => { setNow(new Date(Date.now() + 3600000)); }, []); // Lagos is UTC+1
  if (!now) return null;
  const y = now.getUTCFullYear(), m = now.getUTCMonth(), day = now.getUTCDate();
  const total = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(), left = total - day + 1;
  const month = new Date(Date.UTC(y, m, 1)).toLocaleDateString("en-GB", { month: "long", timeZone: "UTC" });
  const soon = y < 2027;
  return (<span className="block text-xs font-bold text-muted">{`${left} ${left === 1 ? "day" : "days"} left in ${month}`}{soon ? " · prizes start in January" : " · prizes are given when it ends"}</span>);
}
