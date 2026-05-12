import type { OrganizationalRiskAnalysis } from "@/services/risk-engine/analyze-organization";

import type {
  ResilienceComparableSnapshot,
  ResilienceComparisonSubject,
  ResilienceScenarioSnapshotMetrics,
} from "@/types/comparative-resilience";
import type { PreparedRiskSubcategoryId } from "@/types/prepared-risk-index";
import type { SimulationRunResult } from "@/types/simulation";

function subcategoryMaps(pri: OrganizationalRiskAnalysis["scores"]["preparedRiskIndex"]): {
  raws: Record<PreparedRiskSubcategoryId, number>;
  weighted: Record<PreparedRiskSubcategoryId, number>;
} {
  const raws = {} as Record<PreparedRiskSubcategoryId, number>;
  const weighted = {} as Record<PreparedRiskSubcategoryId, number>;
  for (const s of pri.subcategories) {
    raws[s.id] = s.rawScore;
    weighted[s.id] = s.weightedContribution;
  }
  return { raws, weighted };
}

function scenarioMetrics(run: SimulationRunResult): ResilienceScenarioSnapshotMetrics {
  return {
    scenarioId: run.scenarioId,
    title: run.title,
    category: run.category,
    blastRadius: run.blastRadius.score,
    strainIndex: Math.round(run.operationalPropagation.operationalStrainIndex * 100) / 100,
    affectedCount: run.operationalPropagation.affectedNodeIds.length,
    propagationMaxDepth: run.operationalPropagation.maxDepth,
    recoveryImpact: run.impact.recovery,
    operationsImpact: run.impact.operations,
  };
}

export type BuildResilienceSnapshotInput = {
  subject: ResilienceComparisonSubject;
  organizationId: string;
  analysis: OrganizationalRiskAnalysis;
  simulations: readonly SimulationRunResult[];
};

/**
 * Materializes a portable snapshot for longitudinal or cross-slice comparison.
 * Persist as JSON (storage is caller-owned) and rehydrate for `compareResilienceSnapshots`.
 */
export function buildResilienceComparableSnapshot(
  input: BuildResilienceSnapshotInput,
): ResilienceComparableSnapshot {
  const { analysis, simulations } = input;
  const pri = analysis.scores.preparedRiskIndex;
  const { raws, weighted } = subcategoryMaps(pri);

  let meanBlast = 0;
  let meanStrain = 0;
  let meanRec = 0;
  let meanOps = 0;
  const n = simulations.length;
  for (const r of simulations) {
    meanBlast += r.blastRadius.score;
    meanStrain += r.operationalPropagation.operationalStrainIndex;
    meanRec += r.impact.recovery;
    meanOps += r.impact.operations;
  }
  if (n > 0) {
    meanBlast = Math.round((meanBlast / n) * 100) / 100;
    meanStrain = Math.round((meanStrain / n) * 100) / 100;
    meanRec = Math.round((meanRec / n) * 100) / 100;
    meanOps = Math.round((meanOps / n) * 100) / 100;
  }

  return {
    schemaVersion: "1",
    subject: input.subject,
    organizationId: input.organizationId,
    scoring: {
      organizationalRiskIndex: analysis.scores.organizationalRiskIndex,
      preparedRiskOverall: pri.overallScore,
      weightsVersion: analysis.scores.weightsVersion,
      preparedRiskWeightsVersion: pri.weightsVersion,
      subcategoryRaws: raws,
      subcategoryWeighted: weighted,
    },
    exposure: { ...analysis.exposure },
    propagation: {
      maxDependencyHops: analysis.propagation.maxDependencyHops,
    },
    graphShape: {
      nodeCount: analysis.graph.nodes.length,
      edgeCount: analysis.graph.edges.length,
    },
    simulationAggregate: {
      runCount: n,
      meanBlastRadius: meanBlast,
      meanStrainIndex: meanStrain,
      meanRecoveryImpact: meanRec,
      meanOperationsImpact: meanOps,
    },
    scenarios: [...simulations]
      .sort((a, b) => a.scenarioId.localeCompare(b.scenarioId))
      .map(scenarioMetrics),
  };
}
