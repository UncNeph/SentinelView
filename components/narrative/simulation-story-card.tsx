"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useId, useMemo, useState } from "react";

import { cn } from "@/lib/utils/cn";

import { ProgressiveDisclosure, truncateText } from "@/components/layout/progressive-disclosure";
import { SimulationExplainabilityStack } from "@/components/explainability/simulation-explainability-stack";
import type { GraphExplainabilitySlim } from "@/components/explainability/relationship-influence-strip";
import { useOperationalModelOptional } from "@/components/operational-model/operational-model-context";
import { capNodeIdsForLens } from "@/services/operational-lens";
import { ImpactExplanationList } from "@/components/narrative/impact-explanation-list";
import { RemediationPriorityModules } from "@/components/narrative/remediation-priority-modules";
import { EscalationProgressionSystem } from "@/components/simulation/escalation-progression-system";

import type { SimulationNarrative } from "@/types/narrative";
import type { OperationalObservationBundle } from "@/types/operational-observations";
import type { SimulationRunResult } from "@/types/simulation";

type SimulationStoryCardProps = {
  narrative: SimulationNarrative;
  run: SimulationRunResult;
  observationBundle?: OperationalObservationBundle;
  graphExplainability?: GraphExplainabilitySlim;
};

export function SimulationStoryCard({
  narrative,
  run,
  observationBundle,
  graphExplainability,
}: SimulationStoryCardProps) {
  const detailPanelId = useId();
  const [detailOpen, setDetailOpen] = useState(false);
  const om = useOperationalModelOptional();
  const setOperationalFocus = om?.setOperationalFocus;

  useEffect(() => {
    if (!detailOpen || !setOperationalFocus) return;
    const chain = new Set<string>();
    for (const step of run.escalation) {
      for (const id of step.affectedNodeIds) chain.add(id);
    }
    setOperationalFocus({
      scenarioId: run.scenarioId,
      title: run.title,
      blastRadius: run.blastRadius.score,
      category: run.category,
      propagationNodeIds: capNodeIdsForLens(run.operationalPropagation.affectedNodeIds),
      chainNodeIds: capNodeIdsForLens([...chain]),
      weaknessKeys: run.weaknesses.slice(0, 12).map((w) => w.key),
      contextLines: run.cascading.cascadeNarrative.slice(0, 3).filter(Boolean),
      operationalStrainIndex: run.operationalPropagation.operationalStrainIndex,
    });
  }, [
    detailOpen,
    setOperationalFocus,
    run.scenarioId,
    run.title,
    run.category,
    run.blastRadius.score,
    run.operationalPropagation.operationalStrainIndex,
    run.operationalPropagation.affectedNodeIds.length,
  ]);
  const formattedDate = useMemo(
    () =>
      new Date(run.runAt).toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      }),
    [run.runAt],
  );

  const executiveLine = useMemo(
    () => truncateText(narrative.whyItMatters, 220),
    [narrative.whyItMatters],
  );

  const storySummary = useMemo(() => {
    const beats = narrative.whatHappened.length;
    const strains = narrative.whatBreaks.length;
    return `${beats} modeled beat${beats === 1 ? "" : "s"} · ${strains} operational strain line${strains === 1 ? "" : "s"} — open for the full chain and context.`;
  }, [narrative.whatBreaks.length, narrative.whatHappened.length]);

  const remediationPreview = useMemo(() => {
    const first = run.remediations[0]?.title ?? narrative.whatToPrioritize[0]?.title;
    if (first) return `Lead action: ${truncateText(first, 90)}`;
    return "Add graph detail to surface ranked remediations.";
  }, [narrative.whatToPrioritize, run.remediations]);

  return (
    <motion.article
      layout
      className={cn(
        "overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-md)] transition-[box-shadow] duration-[var(--motion-duration-slow)] ease-[var(--motion-ease-out)]",
        om?.focus?.scenarioId === run.scenarioId &&
          "shadow-[var(--shadow-md)] ring-1 ring-[var(--accent)]/[0.14]",
      )}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: [0.22, 0.4, 0, 1] }}
    >
      {/* Level 1 — executive scan */}
      <button
        type="button"
        onClick={() => setDetailOpen((v) => !v)}
        className="flex w-full flex-col gap-5 border-b border-[var(--border)] bg-gradient-to-br from-[var(--surface)] to-[var(--surface-muted)]/80 p-6 text-left shadow-[var(--shadow-xs)] transition-[box-shadow] duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)] hover:shadow-[var(--shadow-sm)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] sm:flex-row sm:items-start sm:justify-between sm:px-8 sm:py-7"
        aria-expanded={detailOpen}
        aria-controls={detailPanelId}
      >
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
            Simulation · <span className="capitalize">{run.category}</span>
          </p>
          <h3 className="mt-2 text-xl font-semibold tracking-tight text-[var(--foreground)] sm:text-[1.35rem]">
            {run.title}
          </h3>
          <p className="mt-2 text-[0.9375rem] font-medium leading-snug text-[var(--foreground)]">
            {narrative.headline}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[var(--foreground-muted)]">{executiveLine}</p>
        </div>
        <div className="flex shrink-0 flex-row gap-4 sm:flex-col sm:items-end sm:gap-3">
          <div className="rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-4 text-left shadow-[var(--shadow-sm)] sm:text-right">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
              Blast radius
            </p>
            <p className="mt-1 text-3xl font-semibold tabular-nums tracking-tight text-[var(--foreground)]">
              {run.blastRadius.score}
              <span className="text-sm font-medium text-[var(--foreground-muted)]">/100</span>
            </p>
          </div>
          <div className="flex flex-col justify-center text-xs text-[var(--foreground-subtle)] sm:items-end">
            <span>{formattedDate}</span>
            <span className="mt-1 font-medium text-[var(--accent)]">
              {detailOpen ? "Hide operational layers" : "Open operational layers"}
            </span>
          </div>
        </div>
      </button>

      <AnimatePresence initial={false}>
        {detailOpen ? (
          <motion.div
            id={detailPanelId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 0.4, 0, 1] }}
            className="border-b border-[var(--border)] bg-[var(--surface-muted)]/30"
          >
            <div className="space-y-5 px-4 py-6 sm:px-6 sm:py-8">
              <ProgressiveDisclosure
                title="Propagation visualization"
                badge="Visual"
                summary="Ring-by-ring reach, strain surfaces, and pressure buildup — optional depth once the headline above is clear."
                learnMoreLabel="Show propagation view"
                showLessLabel="Hide propagation view"
                defaultOpen={false}
              >
                <EscalationProgressionSystem run={run} />
              </ProgressiveDisclosure>

              <ProgressiveDisclosure
                title="Interactive explainability"
                badge="Why"
                summary="Layered answers: why scores landed, why propagation widened, amplification vs resilience, relationship influence, template trace, observation sources, and remediation rank math."
                learnMoreLabel="Open explainability"
                showLessLabel="Close explainability"
                defaultOpen={false}
              >
                <SimulationExplainabilityStack
                  narrative={narrative}
                  run={run}
                  observationBundle={observationBundle}
                  graphExplainability={graphExplainability}
                />
              </ProgressiveDisclosure>

              <ProgressiveDisclosure
                title="Story & modeled chain"
                badge="Narrative"
                summary={storySummary}
                learnMoreLabel="Show story & strain"
                showLessLabel="Hide story & strain"
                defaultOpen={false}
              >
                <div className="space-y-8">
                  <section>
                    <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
                      What happened (modeled)
                    </h4>
                    <ul className="mt-4 space-y-3 text-[0.9375rem] leading-relaxed text-[var(--foreground-muted)]">
                      {narrative.whatHappened.map((line) => (
                        <li key={line} className="flex gap-3">
                          <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--foreground-subtle)]" />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                  <section>
                    <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
                      Why it matters
                    </h4>
                    <p className="mt-4 text-[0.9375rem] leading-relaxed text-[var(--foreground)]">
                      {narrative.whyItMatters}
                    </p>
                  </section>
                  <section>
                    <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
                      What strains operationally
                    </h4>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--foreground-muted)]">
                      Where work may slow, require manual workarounds, or pull leadership into
                      coordination — framed from the modeled chain and impact bands.
                    </p>
                    {narrative.whatBreaks.length === 0 ? (
                      <p className="mt-4 text-sm text-[var(--foreground-muted)]">
                        Once cascade and impact detail are populated, this section lists
                        specific operational strain lines from the model.
                      </p>
                    ) : (
                      <ul className="mt-4 space-y-3 text-[0.9375rem] leading-relaxed text-[var(--foreground-muted)]">
                        {narrative.whatBreaks.map((line) => (
                          <li key={line} className="flex gap-3">
                            <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--foreground-subtle)]" />
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                </div>
              </ProgressiveDisclosure>

              <ProgressiveDisclosure
                title="Operational consequences"
                badge="Impact"
                summary="Dimension-by-dimension intensity (0–5) in calm language — open when you need assurance or recovery framing."
                learnMoreLabel="Show impact detail"
                showLessLabel="Hide impact detail"
                defaultOpen={false}
                variant="muted"
              >
                <p className="mb-4 text-sm text-[var(--foreground-muted)]">
                  Plain-language view of where work slows or governance load increases — tuned
                  to stay strategic, not alarmist.
                </p>
                <ImpactExplanationList items={narrative.impactExplanations} />
              </ProgressiveDisclosure>

              <ProgressiveDisclosure
                title="Prioritized actions (concise)"
                badge="Summary"
                summary={remediationPreview}
                learnMoreLabel="Show action summaries"
                showLessLabel="Hide action summaries"
                defaultOpen={false}
                variant="muted"
              >
                <p className="mb-4 text-sm text-[var(--foreground-muted)]">
                  Short narrative phrasing for scanning — open Interactive explainability for rank scores and
                  rationale trace.
                </p>
                <RemediationPriorityModules items={narrative.whatToPrioritize} />
              </ProgressiveDisclosure>

              <ProgressiveDisclosure
                title="Applicability & model notes"
                badge="Context"
                summary={truncateText(run.applicabilityNarrative, 160)}
                learnMoreLabel="Show full applicability note"
                showLessLabel="Hide applicability note"
                defaultOpen={false}
                variant="muted"
              >
                <p className="text-sm leading-relaxed text-[var(--foreground-muted)]">
                  {run.applicabilityNarrative}
                </p>
              </ProgressiveDisclosure>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.article>
  );
}
