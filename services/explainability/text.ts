/** Collapse whitespace for display-stable copy */
export function normalizeOperationalText(s: string): string {
  return s.replace(/\s+/g, " ").trim();
}

export function uniqueStrings(lines: readonly string[], max: number): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of lines) {
    const s = normalizeOperationalText(raw);
    if (!s || seen.has(s)) continue;
    seen.add(s);
    out.push(s);
    if (out.length >= max) break;
  }
  return out;
}
