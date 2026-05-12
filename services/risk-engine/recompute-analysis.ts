import "server-only";

import { buildOperationalLayerPortfolioAnalysis } from "@/services/operational-layers/build-operational-layer-portfolio";
import { buildPropagationPrep } from "@/services/risk-graph/propagation-prep";
import { computeOrganizationalExposure } from "@/services/risk-graph/exposure";
import { prepareOrganizationalRiskScores } from "@/services/risk-graph/scoring-prep";

import type { OrganizationalRiskAnalysis } from "@/services/risk-engine/analyze-organization";
import type { OrganizationalRiskGraph } from "@/types/risk-graph";

/**
 * Re-run exposure, propagation prep, scoring, and operational layers from an in-memory graph.
 * Used for deterministic what-if planning without persisting graph edits.
 */
export function recomputeOrganizationalRiskAnalysis(
  graph: OrganizationalRiskGraph,
): OrganizationalRiskAnalysis {
  const exposure = computeOrganizationalExposure(graph);
  const propagation = buildPropagationPrep(graph);
  const scores = prepareOrganizationalRiskScores(graph, exposure, propagation);
  const operationalLayerPortfolio = buildOperationalLayerPortfolioAnalysis(
    graph,
    exposure,
    scores.preparedRiskIndex,
  );
  return { graph, exposure, propagation, scores, operationalLayerPortfolio };
}
