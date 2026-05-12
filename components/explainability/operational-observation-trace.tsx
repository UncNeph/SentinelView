"use client";

import { partitionObservationsForExplainability } from "@/services/explainability/build-simulation-explainability-surface";

import { ExplainabilitySourceChips } from "@/components/explainability/explainability-source-chips";

import type {
  OperationalObservation,
  OperationalObservationBundle,
} from "@/types/operational-observations";

type OperationalObservationTraceProps = {
  bundle?: OperationalObservationBundle;
};

function ObservationBlock({
  title,
  description,
  emptyMessage,
  items,
}: {
  title: string;
  description: string;
  emptyMessage: string;
  items: readonly OperationalObservation[];
}) {
  if (items.length === 0) {
    return (
      <section>
        <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
          {title}
        </h4>
        <p className="mt-2 text-sm text-[var(--foreground-muted)]">{emptyMessage}</p>
      </section>
    );
  }

  return (
    <section>
      <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
        {title}
      </h4>
      <p className="mt-2 text-xs leading-relaxed text-[var(--foreground-muted)]">{description}</p>
      <ul className="mt-4 space-y-3">
        {items.map((obs) => (
          <li
            key={obs.id}
            className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)]/70 px-3 py-3"
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--foreground-subtle)]">
              {obs.category}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-[var(--foreground)]">{obs.statement}</p>
            <p className="mt-2 text-[10px] font-medium uppercase tracking-wide text-[var(--foreground-subtle)]">
              Sources
            </p>
            <ExplainabilitySourceChips sources={obs.sources} compact />
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * Traces rules-based observations back to citeable inputs — suite vs posture split.
 */
export function OperationalObservationTrace({ bundle }: OperationalObservationTraceProps) {
  const { suiteLinked, postureSignals } = partitionObservationsForExplainability(bundle);

  if (!bundle || bundle.observations.length === 0) {
    return (
      <p className="text-sm text-[var(--foreground-muted)]">
        Operational observations appear when graph and preparedness thresholds produce rule hits.
      </p>
    );
  }

  return (
    <div className="space-y-8 text-sm text-[var(--foreground-muted)]">
      <ObservationBlock
        title="Suite-informed observations"
        description="These lines used aggregate simulation statistics from the same graph run — useful when a single scenario card needs organizational context."
        emptyMessage="No suite-level observation fired — thresholds for mean strain or blast ceiling were not crossed."
        items={suiteLinked}
      />
      <ObservationBlock
        title="Baseline posture signals"
        description="Preparedness sub-scores and graph inventory cues evaluated before any one scenario narrative — same sources power the risk workspace."
        emptyMessage="No additional pri/graph observations in the current bundle window."
        items={postureSignals}
      />
    </div>
  );
}
