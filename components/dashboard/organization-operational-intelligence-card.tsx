"use client";

import { ExplainabilitySourceChips } from "@/components/explainability/explainability-source-chips";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useOperationalLensActive } from "@/components/operational-model/operational-lens-catalog";

import type { OrganizationOperationalIntelligence } from "@/types/explainability";

type OrganizationOperationalIntelligenceCardProps = {
  intelligence: OrganizationOperationalIntelligence;
};

export function OrganizationOperationalIntelligenceCard({
  intelligence,
}: OrganizationOperationalIntelligenceCardProps) {
  const { structural, preparedness } = intelligence;
  const { focus, lens } = useOperationalLensActive();

  return (
    <Card className="overflow-hidden border-[var(--border-strong)] shadow-[var(--shadow-md)]">
      <CardHeader className="border-b border-[var(--border)] bg-[var(--surface-muted)]/40">
        <CardTitle>Modeled operational synthesis</CardTitle>
        <CardDescription>
          Template-composed from the graph and scoring engines — a steady readout of structural posture
          and the Prepared Risk Index for this slice.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8 pt-6">
        {focus && lens ? (
          <p className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-muted)]/50 px-3 py-2 text-xs leading-relaxed text-[var(--foreground-muted)]">
            <span className="font-medium text-[var(--foreground)]">{focus.title}</span> is the active
            scenario lens (blast {focus.blastRadius}/100, strain {lens.operationalStrainIndex.toFixed(2)}/5) — the synthesis below stays anchored to that modeled context until you change it in visualizations or simulations.
          </p>
        ) : null}
        <section>
          <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
            Structural reasoning
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-[var(--foreground)]">{structural.summary}</p>
          <ul className="mt-4 space-y-2 text-sm leading-relaxed text-[var(--foreground-muted)]">
            {structural.observations.map((line) => (
              <li key={line} className="flex gap-2">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--foreground-subtle)]" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
            Prepared risk index justification
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-[var(--foreground)]">{preparedness.indexFraming}</p>
          <ul className="mt-4 space-y-2 text-sm leading-relaxed text-[var(--foreground-muted)]">
            {preparedness.contributorSummaries.map((line) => (
              <li key={line} className="flex gap-2">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--accent)]/50" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
          {preparedness.operationalObservations.length > 0 ? (
            <div className="mt-6">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
                Operational observations
              </p>
              <ul className="mt-2 space-y-2 text-sm text-[var(--foreground-muted)]">
                {preparedness.operationalObservations.map((line) => (
                  <li key={line} className="flex gap-2">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--foreground-subtle)]" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {preparedness.exposureAmplifiers.length > 0 ? (
            <div className="mt-6">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
                Exposure amplifiers
              </p>
              <ul className="mt-2 space-y-2 text-sm text-[var(--foreground-muted)]">
                {preparedness.exposureAmplifiers.map((line) => (
                  <li key={line} className="flex gap-2">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-amber-500/70" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {preparedness.resilienceOffsets.length > 0 ? (
            <div className="mt-6">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
                Resilience offsets
              </p>
              <ul className="mt-2 space-y-2 text-sm text-[var(--foreground-muted)]">
                {preparedness.resilienceOffsets.map((line) => (
                  <li key={line} className="flex gap-2">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-emerald-600/60" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>

        {intelligence.observationEngine.observations.length > 0 ? (
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
              Rules-based operational observations
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[var(--foreground-muted)]">
              Deterministic thresholds on preparedness sub-scores, exposure flags, and graph shape
              — each line lists machine-readable sources for audit.
            </p>
            <ul className="mt-4 space-y-4 text-sm leading-relaxed text-[var(--foreground-muted)]">
              {intelligence.observationEngine.observations.map((obs) => (
                <li key={obs.id} className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)]/60 px-3 py-3">
                  <p className="font-medium text-[var(--foreground)]">{obs.statement}</p>
                  <p className="mt-2 text-[10px] font-medium uppercase tracking-wide text-[var(--foreground-subtle)]">
                    Sources
                  </p>
                  <ExplainabilitySourceChips sources={obs.sources} compact />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {intelligence.simulationThemes && intelligence.simulationThemes.length > 0 ? (
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
              Scenario cross-check (when run)
            </h3>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[var(--foreground-muted)]">
              {intelligence.simulationThemes.map((line) => (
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
