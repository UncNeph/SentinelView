"use client";

import Link from "next/link";

import { ProgressiveDisclosure, truncateText } from "@/components/layout/progressive-disclosure";
import { OperationalObservationTrace } from "@/components/explainability/operational-observation-trace";
import { RelationshipInfluenceStrip } from "@/components/explainability/relationship-influence-strip";
import type { GraphExplainabilitySlim } from "@/components/explainability/relationship-influence-strip";
import { RemediationExplainabilityList } from "@/components/explainability/remediation-explainability-list";
import { ScoreExplanationDrilldown } from "@/components/explainability/score-explanation-drilldown";
import { SimulationReasoningTrace } from "@/components/explainability/simulation-reasoning-trace";
import { WhyThisMattersStrip } from "@/components/explainability/why-this-matters-strip";

import type { SimulationNarrative } from "@/types/narrative";
import type { OperationalObservationBundle } from "@/types/operational-observations";
import type { SimulationRunResult } from "@/types/simulation";

export type SimulationExplainabilityStackProps = {
  narrative: SimulationNarrative;
  run: SimulationRunResult;
  observationBundle?: OperationalObservationBundle;
  graphExplainability?: GraphExplainabilitySlim;
};

/**
 * Layered interactive explainability for simulations — deterministic sources only.
 */
export function SimulationExplainabilityStack({
  narrative,
  run,
  observationBundle,
  graphExplainability,
}: SimulationExplainabilityStackProps) {
  const anchor = narrative.operationalIntelligence.propagation.rationaleLines[0];
  const prop = narrative.operationalIntelligence.propagation;

  return (
    <div className="space-y-5">
      <ProgressiveDisclosure
        title="Why this matters & strategic synthesis"
        badge="Explainability"
        summary={truncateText(narrative.whyItMatters, 150)}
        learnMoreLabel="Open synthesis & why"
        showLessLabel="Close synthesis & why"
        defaultOpen={false}
      >
        <div className="space-y-8 text-sm leading-relaxed text-[var(--foreground-muted)]">
          <WhyThisMattersStrip
            whyItMatters={narrative.whyItMatters}
            headline={narrative.headline}
            anchorLine={anchor}
          />
          <section>
            <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
              Leadership readout
            </h4>
            <p className="mt-3 text-[var(--foreground)]">
              {narrative.operationalIntelligence.leadershipSummary}
            </p>
          </section>
          <section>
            <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
              Structural context
            </h4>
            <p className="mt-3">{narrative.operationalIntelligence.structuralNote}</p>
          </section>
          <section>
            <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
              Preparedness interpretation
            </h4>
            <p className="mt-3">{narrative.operationalIntelligence.preparednessContext}</p>
          </section>
          {narrative.operationalIntelligence.gapSignals.length > 0 ? (
            <section>
              <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
                Modeled gap signals
              </h4>
              <ul className="mt-3 space-y-2">
                {narrative.operationalIntelligence.gapSignals.map((line) => (
                  <li key={line} className="flex gap-2">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--foreground-subtle)]" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      </ProgressiveDisclosure>

      <ProgressiveDisclosure
        title="Scores & model bounds"
        badge="Drilldown"
        summary="Blast, strain index, reach, and the executive readout — each layer opens with citeable mechanics."
        learnMoreLabel="Open score layers"
        showLessLabel="Close score layers"
        defaultOpen={false}
        variant="muted"
      >
        <ScoreExplanationDrilldown run={run} narrative={narrative} />
      </ProgressiveDisclosure>

      <ProgressiveDisclosure
        title="Propagation rationale & dependency stress"
        badge="Trace"
        summary={truncateText(prop.framing, 140)}
        learnMoreLabel="Open propagation detail"
        showLessLabel="Close propagation detail"
        defaultOpen={false}
      >
        <div className="space-y-8 text-sm leading-relaxed text-[var(--foreground-muted)]">
          <section>
            <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
              Framing
            </h4>
            <p className="mt-3 text-[var(--foreground)]">{prop.framing}</p>
          </section>
          <section>
            <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
              Why propagation widened
            </h4>
            <ul className="mt-3 space-y-2">
              {prop.rationaleLines.map((line) => (
                <li key={line} className="flex gap-2">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--foreground-subtle)]" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <details className="group mt-4 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-muted)]/40 px-3 py-2 text-xs text-[var(--foreground-muted)]">
              <summary className="cursor-pointer list-none font-medium text-[var(--foreground)] [&::-webkit-details-marker]:hidden">
                <span>
                  Full widening lines from engine (
                  {run.operationalPropagation.explanation.whyPropagationWidened.length})
                </span>
                <span className="mt-1 block text-[var(--accent)] group-open:hidden">Open</span>
                <span className="mt-1 hidden text-[var(--foreground-muted)] group-open:block">Hide</span>
              </summary>
              <ul className="mt-2 space-y-1.5 pl-1">
                {run.operationalPropagation.explanation.whyPropagationWidened.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </details>
          </section>
          <section className="grid gap-6 sm:grid-cols-2">
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
                Dependency amplification (interpretation)
              </h4>
              {prop.amplificationLines.length === 0 ? (
                <p className="mt-3 text-[var(--foreground-muted)]">
                  No strong modeled amplifiers in this path — strain stayed within ordinary transfer bands.
                </p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {prop.amplificationLines.map((line) => (
                    <li key={line} className="flex gap-2">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-amber-500/75" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              )}
              <h4 className="mt-6 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
                Engine amplification events
              </h4>
              <ul className="mt-3 space-y-2">
                {run.operationalPropagation.explanation.amplification.length === 0 ? (
                  <li className="text-[var(--foreground-muted)]">No amplification events in this slice.</li>
                ) : (
                  run.operationalPropagation.explanation.amplification.map((a) => (
                    <li key={`${a.ruleId}-${a.nodeId}`} className="flex gap-2">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-amber-500/80" />
                      <span>{a.label}</span>
                    </li>
                  ))
                )}
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
                Resilience offset (interpretation)
              </h4>
              <ul className="mt-3 space-y-2">
                {prop.resilienceLines.map((line) => (
                  <li key={line} className="flex gap-2">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-emerald-600/60" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
              <h4 className="mt-6 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
                Resilience dampening (engine)
              </h4>
              <ul className="mt-3 space-y-2">
                {run.operationalPropagation.explanation.dampening.length === 0 ? (
                  <li className="text-[var(--foreground-muted)]">Limited modeled controls absorbed strain here.</li>
                ) : (
                  run.operationalPropagation.explanation.dampening.map((d) => (
                    <li key={`${d.ruleId}-${d.nodeId}`} className="flex gap-2">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-emerald-500/70" />
                      <span>{d.label}</span>
                    </li>
                  ))
                )}
              </ul>
            </div>
          </section>
          <section>
            <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
              Blast radius rationale
            </h4>
            <p className="mt-3 text-[var(--foreground)]">{prop.blastJustification}</p>
            <p className="mt-2 text-xs text-[var(--foreground-subtle)]">
              Engine narrative: {run.operationalPropagation.explanation.finalBlastRationale}
            </p>
          </section>
        </div>
      </ProgressiveDisclosure>

      <ProgressiveDisclosure
        title="Relationship influence"
        badge="Graph"
        summary="How dependency edges concentrated load in this run — plus optional portfolio relationship readout."
        learnMoreLabel="Open relationship influence"
        showLessLabel="Close relationship influence"
        defaultOpen={false}
        variant="muted"
      >
        <RelationshipInfluenceStrip run={run} graphExplainability={graphExplainability} />
      </ProgressiveDisclosure>

      <ProgressiveDisclosure
        title="Simulation reasoning (template trace)"
        badge="Deterministic"
        summary="Scenario definition trace: triggers, propagation notes, strain lenses, resilience modifiers, scoring hooks."
        learnMoreLabel="Open reasoning trace"
        showLessLabel="Close reasoning trace"
        defaultOpen={false}
      >
        <SimulationReasoningTrace trace={run.scenarioExecutionTrace} />
      </ProgressiveDisclosure>

      <ProgressiveDisclosure
        title="Operational observation tracing"
        badge="Sources"
        summary="Rules fired on this graph run — suite-level and posture signals with citeable inputs."
        learnMoreLabel="Open observation trace"
        showLessLabel="Close observation trace"
        defaultOpen={false}
        variant="muted"
      >
        <OperationalObservationTrace bundle={observationBundle} />
      </ProgressiveDisclosure>

      <ProgressiveDisclosure
        title="Remediation priorities & why they rank"
        badge="Actions"
        summary="Engine rationale, category, modeled priority score, and footprint size — same ordering as exports."
        learnMoreLabel="Open remediation explainability"
        showLessLabel="Close remediation explainability"
        defaultOpen={false}
      >
        <RemediationExplainabilityList run={run} />
        <p className="mt-4 text-xs text-[var(--foreground-subtle)]">
          Shorter narrative phrasing for decks lives in story mode; this panel is the traceable prioritization view.
        </p>
      </ProgressiveDisclosure>

      <p className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-muted)]/40 px-4 py-3 text-xs leading-relaxed text-[var(--foreground-muted)]">
        For modeled scope, assumptions, and what indices do not claim, see{" "}
        <Link href="/dashboard/simulations#trust-transparency" className="sv-text-link font-medium">
          Trust & transparency
        </Link>{" "}
        on the simulations workspace (same graph snapshot).
      </p>
    </div>
  );
}
