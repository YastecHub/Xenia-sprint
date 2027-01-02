import { iconFor } from "@/lib/noteIcons";
import { TermLink } from "@/components/TermLink";
import { ReelEmbed } from "@/components/ReelEmbed";
import { ShortVideo } from "@/components/ShortVideo";
export function ProgressBar({ value, max = 100, label, themed }: { value: number; max?: number; label: string; themed?: boolean }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="h-4 rounded-full bg-line overflow-hidden">
      <div className={`h-full rounded-full transition-all relative ${themed ? "bar-theme" : "bg-gold"}`} style={{ width: `${pct}%` }}><span className="absolute inset-x-2 top-1 h-1 rounded-full" style={{ background: "rgba(255,255,255,.4)" }} /></div>
    </div>
  );
}
export function Stat({ label, value, hint }: { label: string; value: React.ReactNode; hint?: string }) {
  return (
    <div className="rounded-2xl border-2 border-line bg-paper px-3 py-2 text-center">
      <div className="text-lg font-black leading-tight">{value}</div>
      <div className="text-[10px] font-extrabold text-muted uppercase tracking-wide leading-tight">{label}</div>
      {hint && <div className="text-[11px] text-muted mt-0.5">{hint}</div>}
    </div>
  );
}
export function Notice({ kind = "info", children }: { kind?: "info" | "ok" | "bad"; children: React.ReactNode }) {
  const c = kind === "ok" ? "bg-ok-soft text-ok-dark" : kind === "bad" ? "bg-bad-soft text-bad-dark" : "bg-gold-soft text-gold-deep";
  return <div role={kind === "bad" ? "alert" : "status"} className={`rounded-2xl px-4 py-3 text-sm font-bold ${c}`}>{children}</div>;
}
export function Md({ text }: { text: string }) {
  // Small, safe markdown renderer: headings, bullet/numbered lists, tables, quotes, rules, bold/italic/code.
  // No raw HTML is ever rendered (everything is built as React nodes).
  const inline = (s: string): React.ReactNode[] =>
    s.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|`[^`]+`|\[[^\]]+\]\(#t:[0-9a-f-]{36}\))/gi).map((p, i) => {
      const tl = /^\[([^\]]+)\]\(#t:([0-9a-f-]{36})\)$/i.exec(p);
      if (tl) return <TermLink key={i} id={tl[2]}>{tl[1]}</TermLink>;
      if (p.startsWith("**") && p.endsWith("**") && p.length > 4) return <strong key={i}>{inline(p.slice(2, -2))}</strong>;
      if (p.startsWith("`") && p.endsWith("`") && p.length > 2) return <code key={i}>{p.slice(1, -1)}</code>;
      if (p.startsWith("*") && p.endsWith("*") && p.length > 2) return <em key={i}>{p.slice(1, -1)}</em>;
      return p;
    });
  const cells = (l: string) => l.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
  const lines = text.replace(/\r/g, "").split("\n");
  const out: React.ReactNode[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const t = line.trim();
    if (!t) { i++; continue; }
    const h = /^(#{1,4})\s+(.*)$/.exec(t);
    if (h) {
      const lvl = h[1].length;
      // A small colour picture of what the heading is about, on every level's notes.
      const ic = iconFor(h[2]);
      // eslint-disable-next-line @next/next/no-img-element
      const head = <>{ic && <img src={`/note-icons/${ic}.webp`} alt="" width={30} height={30} loading="lazy" decoding="async" className="inline-block mr-2 align-[-0.4em]" />}{inline(h[2])}</>;
      out.push(lvl <= 2 ? <h2 key={out.length}>{head}</h2> : <h3 key={out.length}>{head}</h3>);
      i++; continue;
    }
    const im = /^!\[([^\]]*)\]\((\/media\/[a-z0-9-]+)(?:\s+"([^"]*)")?\)$/i.exec(t);
    if (im) {
      // Only same-site /media/ figures are allowed (served to signed-in users only).
      // eslint-disable-next-line @next/next/no-img-element
      out.push(<figure key={out.length} className="fig"><img src={im[2]} alt={im[1]} loading="lazy" />{(im[3] || im[1]) && <figcaption>{im[3] || im[1]}</figcaption>}</figure>);
      i++; continue;
    }
    // A short video between sections: a line like  @[reel](https://www.instagram.com/reel/XXXX/ "Title")
    const rl = /^@\[reel(-admin)?\]\(https:\/\/(?:www\.)?instagram\.com\/reel\/([A-Za-z0-9_-]{5,20})\/?(?:\?[^\s)"]*)?(?:\s+"([^"]*)")?\)$/.exec(t);
    if (rl) { out.push(<ReelEmbed key={out.length} id={rl[2]} title={rl[3]} adminOnly={!!rl[1]} />); i++; continue; }
    // A YouTube Short with our own controls:  @[short](https://www.youtube.com/shorts/XXXXXXXXXXX "Title")   (@[short-admin] shows it to the super admin only)
    const sh = /^@\[short(-admin)?\]\(https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:shorts\/|watch\?v=)|youtu\.be\/)([A-Za-z0-9_-]{11})[^\s)"]*(?:\s+"([^"]*)")?\)$/.exec(t);
    if (sh) { out.push(<ShortVideo key={out.length} id={sh[2]} title={sh[3]} adminOnly={!!sh[1]} />); i++; continue; }
    if (/^(-{3,}|\*{3,})$/.test(t)) { out.push(<hr key={out.length} />); i++; continue; }
    if (t.startsWith("|") && i + 1 < lines.length && /^\|?\s*:?-{2,}/.test(lines[i + 1].trim())) {
      const head = cells(t); i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) { rows.push(cells(lines[i])); i++; }
      out.push(
        <div key={out.length} className="tbl-wrap"><table>
          <thead><tr>{head.map((c, k) => <th key={k}>{inline(c)}</th>)}</tr></thead>
          <tbody>{rows.map((r, a) => <tr key={a}>{r.map((c, k) => <td key={k}>{inline(c)}</td>)}</tr>)}</tbody>
        </table></div>
      );
      continue;
    }
    if (/^[-*•]\s+/.test(t)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) { items.push(lines[i].trim().replace(/^[-*•]\s+/, "")); i++; }
      out.push(<ul key={out.length}>{items.map((x, k) => <li key={k}>{inline(x)}</li>)}</ul>);
      continue;
    }
    if (/^\d+[.)]\s+/.test(t)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+[.)]\s+/.test(lines[i].trim())) { items.push(lines[i].trim().replace(/^\d+[.)]\s+/, "")); i++; }
      out.push(<ol key={out.length}>{items.map((x, k) => <li key={k}>{inline(x)}</li>)}</ol>);
      continue;
    }
    if (t.startsWith(">")) {
      const txt = t.replace(/^>\s?/, "");
      const k = /^\*\*(Mnemonic|Example|Clinical|From the slides|From the textbook|Remember)/.exec(txt)?.[1];
      const cls = k ? { Mnemonic: "bq-mnem", Example: "bq-ex", Clinical: "bq-clin", "From the slides": "bq-slide", "From the textbook": "bq-text", Remember: "bq-rem" }[k] : undefined;
      out.push(<blockquote key={out.length} className={cls}>{inline(txt)}</blockquote>); i++; continue;
    }
    // paragraph: merge consecutive plain lines
    const para: string[] = [t]; i++;
    while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|[-*•]\s|\d+[.)]\s|>|\||!\[)/.test(lines[i].trim())) { para.push(lines[i].trim()); i++; }
    out.push(<p key={out.length}>{inline(para.join(" "))}</p>);
  }
  return <div className="prose-lesson">{out}</div>;
}
