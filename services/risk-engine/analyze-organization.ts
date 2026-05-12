import "server-only";

import { buildOrganizationalRiskGraph } from "@/services/risk-graph/build-graph";
import { buildPropagationPrep } from "@/services/risk-graph/propagation-prep";
import { computeOrganizationalExposure } from "@/services/risk-graph/exposure";
import { buildOperationalLayerPortfolioAnalysis } from "@/services/operational-layers/build-operational-layer-portfolio";
import { prepareOrganizationalRiskScores } from "@/services/risk-graph/scoring-prep";
import { loadOrganizationalRiskGraphSource } from "@/services/risk-engine/load-organizational-graph-context";

import type { OperationalLayerPortfolioAnalysis } from "@/types/operational-layers";
import type {
  OrganizationalExposureSnapshot,
  OrganizationalRiskGraph,
  OrganizationalRiskScorePrep,
  PropagationPrep,
} from "@/types/risk-graph";

export type OrganizationalRiskAnalysis = {
  graph: OrganizationalRiskGraph;
  exposure: OrganizationalExposureSnapshot;
  propagation: PropagationPrep;
  scores: OrganizationalRiskScorePrep;
  operationalLayerPortfolio: OperationalLayerPortfolioAnalysis;
};

export async function analyzeOrganizationalRisk(
  organizationId: string,
): Promise<OrganizationalRiskAnalysis | null> {
  const source = await loadOrganizationalRiskGraphSource(organizationId);
  if (!source) {
    return null;
  }

  const graph = buildOrganizationalRiskGraph(source);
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
