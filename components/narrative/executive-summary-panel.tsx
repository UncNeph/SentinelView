import type { ExecutiveBriefing } from "@/types/narrative";

type ExecutiveSummaryPanelProps = {
  briefing: ExecutiveBriefing;
  riskIndex: number;
};

export function ExecutiveSummaryPanel({
  briefing,
  riskIndex,
}: ExecutiveSummaryPanelProps) {
  return (
    <section className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-md)]">
      <div className="border-b border-[var(--border)] bg-gradient-to-br from-[var(--surface)] to-[var(--surface-muted)] px-6 py-8 sm:px-8 sm:py-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 max-w-2xl flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
              Executive briefing
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--foreground)] sm:text-[1.65rem] sm:leading-snug">
              Operational posture overview
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[var(--foreground-muted)] sm:text-[0.9375rem]">
              {briefing.organizationName
                ? `Prepared for ${briefing.organizationName}.`
                : "Prepared for your organization."}{" "}
              The index below summarizes modeled structural stress from the current graph
              slice — a composite for comparison and review, not incident likelihood.
            </p>
          </div>

          <div className="shrink-0 rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[var(--surface)] px-6 py-5 shadow-[var(--shadow-sm)] sm:min-w-[11.5rem] sm:text-right">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
              Prepared risk index
            </p>
            <p className="mt-2 flex items-baseline gap-1 sm:justify-end">
              <span className="text-4xl font-semibold tabular-nums tracking-tight text-[var(--foreground)] sm:text-[2.75rem]">
                {riskIndex}
              </span>
              <span className="text-base font-medium text-[var(--foreground-muted)]">
                /100
              </span>
            </p>
            <p className="mt-3 text-xs leading-snug text-[var(--foreground-subtle)]">
              Composite from graph and exposure signals in this model
            </p>
          </div>
        </div>

        <p className="mt-8 max-w-3xl border-t border-[var(--border)] pt-8 text-lg font-normal leading-relaxed text-[var(--foreground)] sm:text-[1.125rem]">
          {briefing.postureSummary}
        </p>
      </div>

      <div className="grid gap-0 lg:grid-cols-2 lg:divide-x lg:divide-[var(--border)]">
        <div className="p-6 sm:p-8">
          <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
            Priority themes
          </h3>
          <ul className="mt-5 space-y-4 text-[0.9375rem] leading-relaxed text-[var(--foreground-muted)]">
            {briefing.priorityThemes.map((line) => (
              <li key={line} className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                <span className="text-[var(--foreground)]">{line}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="border-t border-[var(--border)] p-6 sm:p-8 lg:border-t-0">
          <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
            Resilience orientation
          </h3>
          <p className="mt-5 text-[0.9375rem] leading-relaxed text-[var(--foreground-muted)]">
            {briefing.resilienceNote}
          </p>
          <h3 className="mt-10 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
            Suggested leadership moves
          </h3>
          <ul className="mt-5 space-y-3.5 text-[0.9375rem] leading-relaxed text-[var(--foreground-muted)]">
            {briefing.suggestedMoves.map((line) => (
              <li key={line} className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--foreground-subtle)]" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
