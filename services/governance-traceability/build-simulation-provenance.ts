import "server-only";

import type { SimulationProvenanceRecord } from "@/types/governance-traceability";
import type { SimulationRunResult } from "@/types/simulation";

const SEED_SAMPLE = 8;

export function buildSimulationProvenanceRecords(
  runs: readonly SimulationRunResult[],
  graphFingerprintHash16: string,
): SimulationProvenanceRecord[] {
  return runs.map((run) => {
    const seeds = run.operationalPropagation.explanation.origin.seedNodeIds;
    const hookCount = run.scenarioExecutionTrace?.scoringHookSnapshots?.length ?? 0;
    return {
      scenarioId: run.scenarioId,
      title: run.title,
      runAt: run.runAt,
      graphFingerprintHash16,
      applicabilityNarrative: run.applicabilityNarrative,
      seedNodeCount: seeds.length,
      seedNodeIdsSample: seeds.slice(0, SEED_SAMPLE),
      scoringHookSnapshotCount: hookCount,
      blastRadiusScore: run.blastRadius.score,
      blastAffectedCount: run.blastRadius.affectedCount,
      operationalStrainIndex: run.operationalPropagation.operationalStrainIndex,
      propagationMaxDepth: run.operationalPropagation.maxDepth,
      weaknessKeys: run.weaknesses.map((w) => w.key),
    };
  });
}
