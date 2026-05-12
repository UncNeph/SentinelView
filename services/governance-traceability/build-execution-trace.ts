import "server-only";

import type { DeterministicExecutionTrace, DeterministicExecutionStep } from "@/types/governance-traceability";
import type { SimulationRunResult } from "@/types/simulation";

const MAX_STEPS = 48;

export function buildDeterministicExecutionTrace(
  run: SimulationRunResult,
): DeterministicExecutionTrace {
  const t = run.scenarioExecutionTrace;
  if (!t) {
    return {
      scenarioId: run.scenarioId,
      steps: [
        {
          order: 1,
          phase: "framework",
          detail:
            "No materialized scenario execution trace on this result — template may predate trace capture. Applicability, propagation, and blast outputs remain engine-produced.",
        },
      ],
      assumptionLines: [],
    };
  }

  const steps: DeterministicExecutionStep[] = [];
  let order = 1;
  const push = (phase: string, detail: string) => {
    if (steps.length >= MAX_STEPS) return;
    steps.push({ order: order++, phase, detail });
  };

  push("trigger", t.triggerSummary);
  for (const line of t.originExplained) push("origin", line);
  push("propagation", t.propagationSummary);
  if (t.propagationAuthoringNotes) {
    for (const line of t.propagationAuthoringNotes) push("propagation_authoring", line);
  }
  if (t.amplificationAuthoring) {
    for (const a of t.amplificationAuthoring) {
      push(
        "amplification_authoring",
        `${a.id} (${a.family}, ${a.emphasis}): ${a.executionNote}`,
      );
    }
  }
  for (const line of t.escalationConditionNotes) push("escalation_conditions", line);
  for (const id of t.strainCategories) push("strain_lens", id);
  for (const line of t.resilienceApplied) push("resilience", line);
  for (const line of t.blastWeightingNotes) push("blast_weighting", line);
  if (t.blastPlanningBias !== undefined && t.blastPlanningBias !== 0) {
    push("blast_bias", `Planning bias applied to blast score: ${t.blastPlanningBias >= 0 ? "+" : ""}${t.blastPlanningBias}`);
  }
  for (const line of t.recoveryPathwaySummaries) push("recovery_pathway", line);
  for (const line of t.mitigationThemes) push("mitigation_theme", line);
  if (t.scoringHookSnapshots) {
    for (const s of t.scoringHookSnapshots) {
      push("scoring_hook", `${s.hookId} (${s.kind}): ${s.rationale} → ${s.value}`);
    }
  }
  push("leadership_framing", t.leadershipFraming.headline);
  push("leadership_framing", t.leadershipFraming.closing);

  return {
    scenarioId: run.scenarioId,
    steps,
    assumptionLines: t.recoveryAssumptionLines ?? [],
  };
}
