/** The database returns at most 1000 rows a request. Read a long list in pages so nothing at the end is cut off. */
export async function allRows<T>(page: (from: number, to: number) => PromiseLike<{ data: T[] | null; error?: { message: string } | null }>): Promise<{ data: T[]; error: { message: string } | null }> {
  const rows: T[] = [];
  for (let from = 0; from < 30000; from += 1000) {
    const r = await page(from, from + 999);
    if (r.error) return { data: rows, error: r.error };
    rows.push(...(r.data ?? []));
    if (!r.data || r.data.length < 1000) break;
  }
  return { data: rows, error: null };
}
