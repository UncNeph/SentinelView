import type { GraphNodeId } from "@/types/risk-graph";
import type { RemediationCategory, ScenarioTemplateId, SimulationRunResult } from "@/types/simulation";

export type AggregatedRemediationCandidate = {
  title: string;
  rationale: string;
  category: RemediationCategory;
  basePriorityScore: number;
  targetNodeIds: GraphNodeId[];
  contributingScenarioIds: ScenarioTemplateId[];
};

function normTitle(t: string): string {
  return t.toLowerCase().replace(/\s+/g, " ").trim();
}

/**
 * Dedupes remediation titles across simulation runs; keeps highest base score and merges targets + scenarios.
 */
export function aggregateRemediationCandidates(
  runs: readonly SimulationRunResult[],
): AggregatedRemediationCandidate[] {
  const map = new Map<
    string,
    {
      title: string;
      rationale: string;
      category: RemediationCategory;
      score: number;
      targets: Set<GraphNodeId>;
      scenarios: Set<ScenarioTemplateId>;
    }
  >();

  for (const run of runs) {
    for (const r of run.remediations) {
      const key = normTitle(r.title);
      const prev = map.get(key);
      if (!prev || r.priorityScore > prev.score) {
        map.set(key, {
          title: r.title,
          rationale: r.rationale,
          category: r.category,
          score: r.priorityScore,
          targets: new Set(prev?.targets ?? []),
          scenarios: new Set(prev?.scenarios ?? []),
        });
      }
      const cur = map.get(key)!;
      for (const id of r.targetNodeIds) {
        cur.targets.add(id);
      }
      cur.scenarios.add(run.scenarioId);
      if (r.priorityScore === cur.score && r.rationale.length > cur.rationale.length) {
        cur.rationale = r.rationale;
      }
    }
  }

  return [...map.values()]
    .map((v) => ({
      title: v.title,
      rationale: v.rationale,
      category: v.category,
      basePriorityScore: v.score,
      targetNodeIds: [...v.targets].sort((a, b) => a.localeCompare(b)),
      contributingScenarioIds: [...v.scenarios].sort((a, b) => a.localeCompare(b)),
    }))
    .sort((a, b) => b.basePriorityScore - a.basePriorityScore || a.title.localeCompare(b.title));
}
