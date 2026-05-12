import type { ImpactExplanation } from "@/types/narrative";

export function ImpactExplanationList({
  items,
}: {
  items: readonly ImpactExplanation[];
}) {
  return (
    <ul className="space-y-3">
      {items.map((row) => (
        <li
          key={row.dimension}
          className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 shadow-[var(--shadow-xs)]"
        >
          <p className="text-sm font-semibold text-[var(--foreground)]">{row.label}</p>
          <p className="mt-2 text-sm leading-relaxed text-[var(--foreground-muted)]">
            {row.explanation}
          </p>
        </li>
      ))}
    </ul>
  );
}
