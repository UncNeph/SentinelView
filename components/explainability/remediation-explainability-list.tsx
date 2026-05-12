"use client";

import type { RemediationCategory, SimulationRunResult } from "@/types/simulation";

const CATEGORY_READABLE: Record<RemediationCategory, string> = {
  identity: "Identity",
  resilience: "Resilience",
  vendor: "Vendor",
  access: "Access",
  governance: "Governance",
};

type RemediationExplainabilityListProps = {
  run: SimulationRunResult;
};

/**
 * Why remediation order landed — rank, modeled score, category, and rationale from the engine.
 */
export function RemediationExplainabilityList({ run }: RemediationExplainabilityListProps) {
  if (run.remediations.length === 0) {
    return (
      <p className="text-sm text-[var(--foreground-muted)]">
        No ranked remediations for this scenario — broaden modeled dependencies or controls to unlock actions.
      </p>
    );
  }

  return (
    <ol className="space-y-4">
      {run.remediations.map((r) => (
        <li
          key={`${r.rank}-${r.title}`}
          className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-muted)]/70 px-4 py-4"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
              Priority {r.rank}
            </p>
            <span className="rounded bg-[var(--muted)] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-[var(--foreground-muted)]">
              {CATEGORY_READABLE[r.category]}
            </span>
          </div>
          <p className="mt-2 text-[0.9375rem] font-semibold leading-snug text-[var(--foreground)]">{r.title}</p>
          <p className="mt-2 text-sm leading-relaxed text-[var(--foreground-muted)]">{r.rationale}</p>
          <dl className="mt-4 grid gap-2 border-t border-[var(--border)] pt-3 text-xs text-[var(--foreground-muted)] sm:grid-cols-2">
            <div>
              <dt className="font-medium text-[var(--foreground-subtle)]">Priority score</dt>
              <dd className="tabular-nums text-[var(--foreground)]">{r.priorityScore}/100</dd>
            </div>
            <div>
              <dt className="font-medium text-[var(--foreground-subtle)]">Modeled targets</dt>
              <dd className="tabular-nums text-[var(--foreground)]">{r.targetNodeIds.length} elements</dd>
            </div>
          </dl>
          <p className="mt-3 text-xs leading-relaxed text-[var(--foreground-subtle)]">
            Ordering is deterministic from the scenario plan and graph targets — not a recommendation chatbot.
          </p>
        </li>
      ))}
    </ol>
  );
}
