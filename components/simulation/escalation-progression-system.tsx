"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";

import { OPERATIONAL_PHASE_BY_MECHANISM } from "@/components/simulation/escalation-mechanism-labels";
import { SimulationPlaybackPanel } from "@/components/simulation/simulation-playback-panel";

import type { EscalationStep, OperationalImpactModel, SimulationRunResult } from "@/types/simulation";

const IMPACT_ORDER: (keyof OperationalImpactModel)[] = [
  "operations",
  "revenue",
  "compliance",
  "recovery",
];

const IMPACT_LABEL: Record<keyof OperationalImpactModel, string> = {
  operations: "Delivery",
  revenue: "Revenue continuity",
  compliance: "Assurance load",
  recovery: "Recovery effort",
};

function friendlyKindLabel(kind: string): string {
  const map: Record<string, string> = {
    system: "Systems",
    workflow: "Workflows",
    vendor: "Vendors",
    user: "People",
    asset: "Assets",
    control: "Controls",
    organization: "Organization",
    privileged_access: "Privileged access",
    compliance_obligation: "Obligations",
    external_entity: "External entities",
    unknown: "Other",
  };
  return map[kind] ?? kind.replace(/_/g, " ");
}

function cumulativeScopePerStep(steps: readonly EscalationStep[]): number[] {
  const union = new Set<string>();
  return steps.map((s) => {
    for (const id of s.affectedNodeIds) {
      union.add(id);
    }
    return union.size;
  });
}

function blastMilestonePerStep(blastScore: number, stepCount: number): number[] {
  if (stepCount === 0) return [];
  return Array.from({ length: stepCount }, (_, i) =>
    Math.round(((i + 1) / stepCount) * blastScore),
  );
}

function impactAtStage(
  impact: OperationalImpactModel,
  stageIndex: number,
  totalStages: number,
): OperationalImpactModel {
  if (totalStages <= 0) {
    return { operations: 0, revenue: 0, compliance: 0, recovery: 0 };
  }
  const t = (stageIndex + 1) / totalStages;
  return {
    operations: Math.round(impact.operations * t),
    revenue: Math.round(impact.revenue * t),
    compliance: Math.round(impact.compliance * t),
    recovery: Math.round(impact.recovery * t),
  };
}

type EscalationProgressionSystemProps = {
  run: SimulationRunResult;
};

export function EscalationProgressionSystem({ run }: EscalationProgressionSystemProps) {
  const steps = useMemo(
    () => [...run.escalation].sort((a, b) => a.order - b.order),
    [run.escalation],
  );

  const cumulative = useMemo(() => cumulativeScopePerStep(steps), [steps]);
  const blastMilestones = useMemo(
    () => blastMilestonePerStep(run.blastRadius.score, steps.length),
    [run.blastRadius.score, steps.length],
  );

  const strainKinds = useMemo(() => {
    return Object.entries(run.cascading.affectedByKind)
      .filter(([, n]) => n > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7)
      .map(([key, count]) => ({
        key,
        label: friendlyKindLabel(key),
        count,
      }));
  }, [run.cascading.affectedByKind]);

  const maxStrain = useMemo(
    () => Math.max(1, ...strainKinds.map((s) => s.count)),
    [strainKinds],
  );

  if (steps.length === 0) {
    return (
      <p className="px-6 py-4 text-sm text-[var(--foreground-muted)] sm:px-8">
        Escalation stages will appear once this scenario defines a modeled chain.
      </p>
    );
  }

  return (
    <div className="border-b border-[var(--border)] bg-[var(--surface-muted)]/40 px-4 py-6 sm:px-8 sm:py-8">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
              Escalation progression
            </p>
            <h4 className="mt-1 text-base font-semibold tracking-tight text-[var(--foreground)]">
              How disruption propagates (modeled)
            </h4>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-[var(--foreground-muted)] sm:text-right">
            Stages read in sequence. Reach and scope are cumulative approximations for
            executive orientation — not live telemetry.
          </p>
        </div>

        <div className="mt-8">
          <SimulationPlaybackPanel run={run} />
        </div>

        {/* Horizontal — large screens */}
        <div className="mt-8 hidden lg:block">
          <div className="relative flex items-start gap-0">
            <div
              className="absolute left-[5%] right-[5%] top-5 h-px bg-[var(--border-strong)]"
              aria-hidden
            />
            {steps.map((step, i) => {
              const phase = OPERATIONAL_PHASE_BY_MECHANISM[step.mechanism];
              return (
                <motion.div
                  key={step.order}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.35, ease: "easeOut" }}
                  className="relative z-[1] flex min-w-0 flex-1 flex-col items-stretch px-1"
                >
                  <div className="flex justify-center">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[var(--surface)] bg-[var(--accent)] text-sm font-semibold text-[var(--accent-foreground)] shadow-[var(--shadow-xs)]">
                      {step.order}
                    </div>
                  </div>
                  <div className="mt-4 flex min-h-[8.5rem] flex-col rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-3 shadow-[var(--shadow-sm)]">
                    <p className="text-center text-xs font-semibold leading-snug text-[var(--foreground)]">
                      {step.title}
                    </p>
                    <p className="mt-1.5 text-center text-[10px] font-medium uppercase tracking-wide text-[var(--foreground-subtle)]">
                      {phase.label}
                    </p>
                    <p className="mt-2 line-clamp-3 flex-1 text-center text-[11px] leading-relaxed text-[var(--foreground-muted)]">
                      {step.narrative}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Vertical — small / medium */}
        <div className="mt-6 lg:hidden">
          <div className="relative pl-1">
            <div
              className="absolute bottom-2 left-[21px] top-2 w-px bg-[var(--border-strong)]"
              aria-hidden
            />
            {steps.map((step, i) => {
              const phase = OPERATIONAL_PHASE_BY_MECHANISM[step.mechanism];
              return (
                <motion.div
                  key={step.order}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04, duration: 0.3 }}
                  className="relative flex gap-4 pb-6 last:pb-2"
                >
                  <div className="relative z-[1] flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[var(--surface)] bg-[var(--accent)] text-sm font-semibold text-[var(--accent-foreground)] shadow-[var(--shadow-xs)]">
                    {step.order}
                  </div>
                  <div className="min-w-0 flex-1 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-sm)]">
                    <p className="text-sm font-semibold text-[var(--foreground)]">{step.title}</p>
                    <p className="mt-0.5 text-xs font-medium text-[var(--foreground-subtle)]">
                      {phase.label}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--foreground-muted)]">
                      {step.narrative}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid gap-10 border-t border-[var(--border)] pt-8 lg:grid-cols-2">
          {/* Cascade + blast */}
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
              Modeled reach &amp; scope
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[var(--foreground-muted)]">
              Bars show how far stress extends through the chain; numbers aggregate
              elements touched in the graph.
            </p>
            <ul className="mt-5 space-y-3.5">
              {steps.map((step, i) => {
                const blast = blastMilestones[i] ?? 0;
                const scope = cumulative[i] ?? 0;
                return (
                  <li key={step.order} className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <span className="font-medium text-[var(--foreground)]">
                        {step.order}. {step.title}
                      </span>
                      <span className="shrink-0 tabular-nums text-[var(--foreground-muted)]">
                        {blast}/100 · {scope} elements
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[var(--muted)]">
                      <motion.div
                        className="h-full rounded-full bg-[var(--accent)]"
                        initial={{ width: 0 }}
                        whileInView={{ width: `${blast}%` }}
                        viewport={{ once: true, margin: "-24px" }}
                        transition={{ duration: 0.5, delay: i * 0.05, ease: "easeOut" }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="mt-5 text-xs leading-relaxed text-[var(--foreground-subtle)]">
              Chain outcome:{" "}
              <span className="font-semibold text-[var(--foreground)]">
                {run.blastRadius.score}/100
              </span>{" "}
              — {run.blastRadius.summary}
            </p>
          </div>

          {/* Strain + disruption ladder */}
          <div className="space-y-10">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
                Where strain concentrates
              </p>
              <p className="mt-2 text-xs text-[var(--foreground-muted)]">
                Kinds of modeled elements in cascade scope — systems, workflows, and
                vendors typically carry coordination load.
              </p>
              {strainKinds.length === 0 ? (
                <p className="mt-3 text-sm text-[var(--foreground-muted)]">
                  Enrich the graph to surface strain by kind.
                </p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {strainKinds.map((row, i) => (
                    <li key={row.key}>
                      <div className="flex justify-between text-xs text-[var(--foreground-muted)]">
                        <span>{row.label}</span>
                        <span className="tabular-nums font-semibold text-[var(--foreground)]">
                          {row.count}
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[var(--muted)]">
                        <motion.div
                          className="h-full rounded-full bg-[#78716c]"
                          initial={{ width: 0 }}
                          whileInView={{ width: `${(row.count / maxStrain) * 100}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.45, delay: i * 0.04 }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
                Operational pressure by stage
              </p>
              <p className="mt-2 text-xs text-[var(--foreground-muted)]">
                Each column is a stage; bar height shows modeled intensity building toward
                the final 0–5 profile (delivery, revenue, assurance, recovery).
              </p>
              <div className="mt-5 space-y-5">
                {IMPACT_ORDER.map((dim) => (
                  <div key={dim}>
                    <div className="mb-2 flex justify-between text-xs">
                      <span className="font-medium text-[var(--foreground)]">
                        {IMPACT_LABEL[dim]}
                      </span>
                      <span className="tabular-nums text-[var(--foreground-muted)]">
                        Final {run.impact[dim]}/5
                      </span>
                    </div>
                    <div className="flex h-14 gap-1 sm:h-16">
                      {steps.map((_, stageIdx) => {
                        const v = impactAtStage(run.impact, stageIdx, steps.length)[dim];
                        const h = (v / 5) * 100;
                        return (
                          <motion.div
                            key={stageIdx}
                            className="flex min-w-0 flex-1 flex-col justify-end rounded-md border border-[var(--border)] bg-[var(--surface)] px-0.5 pb-1 pt-1"
                            initial={{ opacity: 0.6 }}
                            whileInView={{ opacity: 1 }}
                            viewport={{ once: true }}
                            transition={{ delay: stageIdx * 0.03 }}
                          >
                            <motion.div
                              className="mx-auto w-[72%] min-w-[4px] max-w-full rounded-sm bg-[var(--foreground)]"
                              initial={{ height: 0 }}
                              whileInView={{ height: `${Math.max(2, h)}%` }}
                              viewport={{ once: true }}
                              transition={{
                                duration: 0.45,
                                delay: stageIdx * 0.05,
                                ease: "easeOut",
                              }}
                              title={`Stage ${stageIdx + 1}: ${v}`}
                            />
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
