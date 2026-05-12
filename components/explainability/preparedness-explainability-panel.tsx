"use client";

import { ProgressiveDisclosure, truncateText } from "@/components/layout/progressive-disclosure";

import type { PreparednessExplainability } from "@/types/explainability";

type PreparednessExplainabilityPanelProps = {
  preparedness: PreparednessExplainability;
};

/**
 * Layered PRI explainability — contributors, amplifiers, offsets, scan-line observations.
 */
export function PreparednessExplainabilityPanel({ preparedness }: PreparednessExplainabilityPanelProps) {
  return (
    <div className="space-y-4">
      <ProgressiveDisclosure
        title="Why the prepared index landed here"
        badge="Explainability"
        summary={truncateText(preparedness.indexFraming, 155)}
        learnMoreLabel="Open index explanation"
        showLessLabel="Close index explanation"
        defaultOpen={false}
      >
        <p className="text-sm leading-relaxed text-[var(--foreground-muted)]">{preparedness.indexFraming}</p>
      </ProgressiveDisclosure>

      <ProgressiveDisclosure
        title="Score contributors"
        badge="Drilldown"
        summary="Top weighted dimensions — each line states contribution, raw score, and weight from the fixed matrix."
        learnMoreLabel="Open contributors"
        showLessLabel="Close contributors"
        defaultOpen={false}
        variant="muted"
      >
        <ul className="space-y-2 text-sm leading-relaxed text-[var(--foreground-muted)]">
          {preparedness.contributorSummaries.map((line) => (
            <li key={line} className="flex gap-2">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--accent)]/50" />
              <span className="text-[var(--foreground)]">{line}</span>
            </li>
          ))}
        </ul>
      </ProgressiveDisclosure>

      <ProgressiveDisclosure
        title="Amplifiers & resilience offsets"
        badge="Balance"
        summary="What raised the composite versus what pulled it back — both are template narratives from the same scoring pass."
        learnMoreLabel="Open amplifiers & offsets"
        showLessLabel="Close amplifiers & offsets"
        defaultOpen={false}
        variant="muted"
      >
        <div className="grid gap-6 sm:grid-cols-2 text-sm text-[var(--foreground-muted)]">
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
              Exposure amplifiers
            </h4>
            {preparedness.exposureAmplifiers.length === 0 ? (
              <p className="mt-3">No amplification narratives crossed the display threshold.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {preparedness.exposureAmplifiers.map((line) => (
                  <li key={line} className="flex gap-2">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-amber-500/70" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
              Resilience offsets
            </h4>
            {preparedness.resilienceOffsets.length === 0 ? (
              <p className="mt-3">No explicit offset lines in this pass.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {preparedness.resilienceOffsets.map((line) => (
                  <li key={line} className="flex gap-2">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-emerald-600/55" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </ProgressiveDisclosure>

      {preparedness.operationalObservations.length > 0 ? (
        <ProgressiveDisclosure
          title="Observations from rules and thresholds"
          badge="PRI"
          summary={truncateText(preparedness.operationalObservations[0] ?? "", 120)}
          learnMoreLabel="Open scan lines"
          showLessLabel="Close scan lines"
          defaultOpen={false}
        >
          <ul className="space-y-2 text-sm text-[var(--foreground-muted)]">
            {preparedness.operationalObservations.map((line) => (
              <li key={line} className="flex gap-2">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--foreground-subtle)]" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </ProgressiveDisclosure>
      ) : null}
    </div>
  );
}
