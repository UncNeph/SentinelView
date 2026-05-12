import { computePreparedRiskIndex } from "@/services/risk-graph/prepared-risk-index";

import type {
  GraphNodeId,
  OrganizationalExposureSnapshot,
  OrganizationalRiskGraph,
  OrganizationalRiskScorePrep,
  PropagationPrep,
} from "@/types/risk-graph";

function clamp01(n: number): number {
  if (Number.isNaN(n)) return 0;
  return Math.min(1, Math.max(0, n));
}

/**
 * Per-node heat for visualization — local attribute blend (orthogonal to portfolio Prepared Risk Index).
 */
function computeNodeScores(graph: OrganizationalRiskGraph): Record<GraphNodeId, number> {
  const nodeScores: Record<GraphNodeId, number> = {};

  for (const node of graph.nodes) {
    const criticality = clamp01(node.risk.operationalCriticality ?? 0.4);
    const blast = clamp01(node.risk.blastRadius ?? 0.35);
    const exploit = clamp01(node.risk.exploitability ?? 0.45);
    const compliance = clamp01(node.risk.complianceExposure ?? 0.25);
    const resilience = clamp01(node.risk.resilienceScore ?? 0.5);

    const raw =
      0.38 * criticality +
      0.22 * blast +
      0.18 * exploit +
      0.17 * compliance +
      0.05 * (1 - resilience);

    const scaled = clamp01(raw) * 100;
    nodeScores[node.id] = Math.round(scaled * 10) / 10;
  }

  return nodeScores;
}

/**
 * Organizational scores: portfolio Prepared Risk Index (transparent subcategories) plus per-node heat map inputs.
 */
export function prepareOrganizationalRiskScores(
  graph: OrganizationalRiskGraph,
  exposure: OrganizationalExposureSnapshot,
  propagation: PropagationPrep,
): OrganizationalRiskScorePrep {
  const preparedRiskIndex = computePreparedRiskIndex(graph, exposure, propagation);
  const nodeScores = computeNodeScores(graph);

  return {
    organizationalRiskIndex: preparedRiskIndex.overallScore,
    preparedRiskIndex,
    nodeScores,
    weightsVersion: "2",
  };
}
