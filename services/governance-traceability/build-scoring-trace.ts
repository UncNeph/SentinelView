import "server-only";

import type { OrganizationalRiskAnalysis } from "@/services/risk-engine/analyze-organization";

import type { ScoringTraceabilityLedger } from "@/types/governance-traceability";

const NODE_HEAT_BLEND_REFERENCE =
  "Per-node heat: 0.38×operationalCriticality + 0.22×blastRadius + 0.18×exploitability + " +
  "0.17×complianceExposure + 0.05×(1−resilienceScore), clamped and scaled to 0–100 " +
  "(see `prepareOrganizationalRiskScores` / `computeNodeScores`).";

export function buildScoringTraceabilityLedger(
  analysis: OrganizationalRiskAnalysis,
): ScoringTraceabilityLedger {
  const { scores, propagation } = analysis;
  const pr = scores.preparedRiskIndex;

  const subcategories = pr.subcategories.map((s) => ({
    id: s.id,
    label: s.label,
    rawScore: s.rawScore,
    weight: s.weight,
    weightedContribution: s.weightedContribution,
    observationCount: s.observations.length,
  }));

  let reachabilitySeedCount = 0;
  for (const set of propagation.dependencyReachability.values()) {
    reachabilitySeedCount += set.size;
  }

  return {
    organizationalRiskIndex: scores.organizationalRiskIndex,
    preparedRiskOverall: pr.overallScore,
    weightsVersion: pr.weightsVersion,
    subcategories,
    propagationPrepSummary: {
      maxDependencyHops: propagation.maxDependencyHops,
      reachabilitySeedCount,
      forwardAdjacencyEntries: propagation.forward.size,
    },
    nodeHeatBlendReference: NODE_HEAT_BLEND_REFERENCE,
  };
}
