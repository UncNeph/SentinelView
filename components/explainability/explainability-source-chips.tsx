"use client";

type ExplainabilitySourceChipsProps = {
  sources: readonly string[];
  /** Visually quieter when nested */
  compact?: boolean;
};

/**
 * Deterministic source tags — citeable inputs, not generative commentary.
 */
export function ExplainabilitySourceChips({ sources, compact }: ExplainabilitySourceChipsProps) {
  if (sources.length === 0) return null;

  return (
    <ul
      className={compact ? "mt-1.5 flex flex-wrap gap-1" : "mt-2 flex flex-wrap gap-1.5"}
      aria-label="Deterministic calculation sources"
    >
      {sources.map((s) => (
        <li key={s}>
          <span
            className={
              compact
                ? "inline-block max-w-full truncate rounded border border-[var(--border)] bg-[var(--surface-muted)]/80 px-1.5 py-0.5 font-mono text-[9px] text-[var(--foreground-muted)]"
                : "inline-block max-w-full truncate rounded border border-[var(--border)] bg-[var(--surface-muted)]/80 px-2 py-0.5 font-mono text-[10px] text-[var(--foreground-muted)]"
            }
            title={s}
          >
            {s}
          </span>
        </li>
      ))}
    </ul>
  );
}
