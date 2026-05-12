"use client";

import { buildEdgeInfluenceRows } from "@/services/explainability/build-simulation-explainability-surface";

import type { SimulationRunResult } from "@/types/simulation";

export type GraphExplainabilitySlim = {
  dependencyPressureSummary: string;
  insightBullets: readonly string[];
  relationshipMix: readonly { label: string; count: number }[];
};

type RelationshipInfluenceStripProps = {
  run: SimulationRunResult;
  graphExplainability?: GraphExplainabilitySlim;
};

/**
 * Which modeled relationships moved strain — edge footprints plus optional graph summary.
 */
export function RelationshipInfluenceStrip({ run, graphExplainability }: RelationshipInfluenceStripProps) {
  const rows = buildEdgeInfluenceRows(run, 8);

  return (
    <div className="space-y-6 text-sm leading-relaxed text-[var(--foreground-muted)]">
      {graphExplainability ? (
        <section>
          <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
            Graph relationship posture
          </h4>
          <p className="mt-3 text-[var(--foreground)]">{graphExplainability.dependencyPressureSummary}</p>
          {graphExplainability.insightBullets.length > 0 ? (
            <ul className="mt-3 space-y-2">
              {graphExplainability.insightBullets.map((b) => (
                <li key={b} className="flex gap-2">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--foreground-subtle)]" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          ) : null}
          {graphExplainability.relationshipMix.length > 0 ? (
            <ul className="mt-4 flex flex-wrap gap-2 text-xs text-[var(--foreground-subtle)]">
              {graphExplainability.relationshipMix.map((m) => (
                <li
                  key={m.label}
                  className="rounded-md border border-[var(--border)] bg-[var(--surface-muted)]/60 px-2 py-1"
                >
                  {m.label}: <span className="tabular-nums text-[var(--foreground-muted)]">{m.count}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}

      <section>
        <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
          Highest-influence edges this run
        </h4>
        <p className="mt-2 text-xs text-[var(--foreground-subtle)]">
          Ordered by traversal count from the operational propagation engine — deterministic, not inferred paths.
        </p>
        {rows.length === 0 ? (
          <p className="mt-3 text-[var(--foreground-muted)]">No edge footprints recorded for this run slice.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {rows.map((r) => (
              <li
                key={r.key}
                className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-muted)]/50 px-3 py-2.5"
              >
                <p className="text-[var(--foreground)]">{r.caption}</p>
                <p className="mt-1 font-mono text-[10px] text-[var(--foreground-subtle)]">
                  {r.edgeKind} · {r.edgeId}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
