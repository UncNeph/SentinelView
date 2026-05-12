import "server-only";

import type { ScenarioVizSnapshot } from "@/types/risk-viz";
import type { SimulationRunResult } from "@/types/simulation";

export function buildScenarioVizSnapshots(
  results: readonly SimulationRunResult[],
): ScenarioVizSnapshot[] {
  return [...results]
    .sort((a, b) => a.title.localeCompare(b.title))
    .map((run) => ({
      scenarioId: run.scenarioId,
      title: run.title,
      category: run.category,
      blastScore: run.blastRadius.score,
      blastSummary: run.blastRadius.summary,
      affectedTotal: run.blastRadius.affectedCount,
      affectedByKind: { ...run.cascading.affectedByKind },
      cascadeNarrative: [...run.cascading.cascadeNarrative],
      escalation: run.escalation.map((e) => ({
        order: e.order,
        title: e.title,
        narrative: e.narrative,
        mechanism: e.mechanism,
      })),
      impact: { ...run.impact },
      remediations: run.remediations.slice(0, 6).map((r) => ({
        rank: r.rank,
        title: r.title,
        category: r.category,
        priorityScore: r.priorityScore,
      })),
    }));
}
