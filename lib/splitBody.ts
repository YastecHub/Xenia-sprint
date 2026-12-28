/** A section's text in n parts of about equal length, cut at a heading where one is near, else at a line. */
export function splitBody(body: string, n: number): string[] {
  const lines = body.replace(/\r/g, "").split("\n");
  const size = body.length / n;
  const parts: string[][] = [[]];
  let seen = 0;
  for (const line of lines) {
    const cur = parts[parts.length - 1];
    const due = seen >= size * parts.length, near = seen >= size * parts.length - size * 0.2;
    if (parts.length < n && cur.length && (due || (near && line.startsWith("#")))) parts.push([]);
    parts[parts.length - 1].push(line);
    seen += line.length + 1;
  }
  // A later part that starts mid-topic gets a heading, so its text is not boxed as an introduction.
  return parts.map((p, i) => { const t = p.join("\n").trim(); return i && !t.startsWith("#") ? `## Continued\n${t}` : t; });
}
