import type { CSSProperties } from "react";
// Per-subject colour themes. Applied as CSS variables so any component can use var(--t), var(--t-d), var(--t-s), var(--t-deep).
export const THEMES: Record<string, { t: string; d: string; s: string; deep: string; hi: string }> = {
  anatomy: { t: "#8B5CF6", d: "#6A3FD6", s: "#F3ECFF", deep: "#4A2394", hi: "#C4A8FF" },
  biochemistry: { t: "#2F6BFF", d: "#1D4FD6", s: "#E8EFFF", deep: "#14307F", hi: "#9DBBFF" },
  physiology: { t: "#F7A072", d: "#E0814F", s: "#FFF1E8", deep: "#8F4A1E", hi: "#FFCDAF" },
  "l100-biology": { t: "#58CC02", d: "#46A302", s: "#EAF9DC", deep: "#2E6B01", hi: "#9BE04F" },
  "l100-zoology": { t: "#D9822B", d: "#B8620B", s: "#FBEEDD", deep: "#7A3E00", hi: "#F0B070" },
  "l100-chemistry": { t: "#1CB0F6", d: "#1899D6", s: "#E2F5FE", deep: "#0B5C82", hi: "#7FD3FB" },
  "l100-physics": { t: "#A560FF", d: "#8549BA", s: "#F3E9FF", deep: "#52267F", hi: "#C9A0FF" },
  "l100-mathematics": { t: "#FF9600", d: "#D97F00", s: "#FFF0D9", deep: "#8A5100", hi: "#FFC266" },
  "l100-computing": { t: "#14B8A6", d: "#0E9384", s: "#DDF7F3", deep: "#075E55", hi: "#6FE0D3" },
  "l100-general": { t: "#E64980", d: "#C2255C", s: "#FDE7EF", deep: "#83103A", hi: "#F59AB8" },
  "jupeb-biology": { t: "#58CC02", d: "#46A302", s: "#EAF9DC", deep: "#2E6B01", hi: "#9BE04F" },
  "jupeb-chemistry": { t: "#1CB0F6", d: "#1899D6", s: "#E2F5FE", deep: "#0B5C82", hi: "#7FD3FB" },
  "jupeb-physics": { t: "#A560FF", d: "#8549BA", s: "#F3E9FF", deep: "#52267F", hi: "#C9A0FF" },
  "jupeb-mathematics": { t: "#FF9600", d: "#D97F00", s: "#FFF0D9", deep: "#8A5100", hi: "#FFC266" },
  "jamb-english": { t: "#E64980", d: "#C2255C", s: "#FDE7EF", deep: "#83103A", hi: "#F59AB8" },
  "jamb-mathematics": { t: "#FF9600", d: "#D97F00", s: "#FFF0D9", deep: "#8A5100", hi: "#FFC266" },
  "jamb-physics": { t: "#A560FF", d: "#8549BA", s: "#F3E9FF", deep: "#52267F", hi: "#C9A0FF" },
  "jamb-chemistry": { t: "#1CB0F6", d: "#1899D6", s: "#E2F5FE", deep: "#0B5C82", hi: "#7FD3FB" },
  "jamb-biology": { t: "#58CC02", d: "#46A302", s: "#EAF9DC", deep: "#2E6B01", hi: "#9BE04F" },
  default: { t: "#FFC800", d: "#D9A600", s: "#FFF6CF", deep: "#8A6500", hi: "#FFE680" },
};
export function themeFor(slug?: string | null): CSSProperties {
  const x = THEMES[slug ?? ""] ?? THEMES.default;
  return { "--t": x.t, "--t-d": x.d, "--t-s": x.s, "--t-deep": x.deep, "--t-hi": x.hi } as CSSProperties;
}
/** Subject of a module code such as "ANA 201a", "PHS 201b" or "BCH 203". */
export const subjectOfCode = (code?: string | null) => { const c = (code ?? "").trim().toUpperCase().slice(0, 3); return c === "ANA" ? "anatomy" : c === "PHS" ? "physiology" : c === "BCH" ? "biochemistry" : ""; };
