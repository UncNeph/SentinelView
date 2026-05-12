"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useOperationalLensActive } from "@/components/operational-model/operational-lens-catalog";
import { explainPreparedRiskIndex } from "@/services/explainability/preparedness-scoring";

import type { PreparedRiskIndexResult } from "@/types/prepared-risk-index";

type PreparedRiskIndexBreakdownProps = {
  prepared: PreparedRiskIndexResult;
};

export function PreparedRiskIndexBreakdown({ prepared }: PreparedRiskIndexBreakdownProps) {
  const explain = explainPreparedRiskIndex(prepared);
  const { lens } = useOperationalLensActive();
  const sorted = [...prepared.subcategories].sort(
    (a, b) => b.weightedContribution - a.weightedContribution || a.label.localeCompare(b.label),
  );

  return (
    <Card className="overflow-hidden shadow-[var(--shadow-md)]">
      <CardHeader className="border-b border-[var(--border)] bg-[var(--surface-muted)]/50">
        <CardTitle>Prepared risk index — breakdown</CardTitle>
        <CardDescription>
          Portfolio weights v{prepared.weightsVersion} (documented in code). Raw scores are 0–100 stress per
          dimension; overall index is the weighted sum. Higher = greater modeled exposure in this slice,
          not a forecast of disruption.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8 pt-6">
        <p className="text-sm leading-relaxed text-[var(--foreground-muted)]">{explain.indexFraming}</p>
        {lens && lens.weaknessTitles.length > 0 ? (
          <p className="text-xs leading-relaxed text-[var(--foreground-subtle)]">
            Active scenario lens surfaces {lens.weaknessTitles.slice(0, 3).join(", ")}
            {lens.weaknessTitles.length > 3 ? "…" : ""} — read sub-scores as structural posture; paired
            scenario runs show where facilitation usually concentrates discussion.
          </p>
        ) : null}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sorted.map((s) => (
            <div
              key={s.id}
              className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-xs)]"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
                {s.label}
              </p>
              <p className="mt-2 text-2xl font-semibold tabular-nums text-[var(--foreground)]">{s.rawScore}</p>
              <p className="mt-1 text-xs text-[var(--foreground-muted)]">
                Weight {(s.weight * 100).toFixed(0)}% · Contribution {s.weightedContribution.toFixed(1)}
              </p>
              {s.observations[0] ? (
                <p className="mt-3 text-xs leading-relaxed text-[var(--foreground-muted)]">{s.observations[0]}</p>
              ) : null}
            </div>
          ))}
        </div>

        {prepared.amplificationNarratives.length > 0 ? (
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
              Exposure amplifiers
            </h3>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[var(--foreground-muted)]">
              {prepared.amplificationNarratives.map((line) => (
                <li key={line} className="flex gap-2">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-amber-500/80" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {prepared.resilienceOffsets.length > 0 ? (
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
              Resilience offsets
            </h3>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[var(--foreground-muted)]">
              {prepared.resilienceOffsets.map((line) => (
                <li key={line} className="flex gap-2">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-emerald-600/70" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {prepared.operationalObservations.length > 0 ? (
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
              Operational observations
            </h3>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[var(--foreground-muted)]">
              {prepared.operationalObservations.map((line) => (
                <li key={line} className="flex gap-2">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--foreground-subtle)]" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </CardContent>
    </Card>
  );
}
