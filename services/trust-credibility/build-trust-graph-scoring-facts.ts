import type {
  OrganizationalRiskGraph,
  OrganizationalRiskScorePrep,
  PropagationPrep,
} from "@/types/risk-graph";
import { SCENARIO_TEMPLATE_IDS } from "@/types/simulation";

import type { TrustGraphScoringFacts } from "@/types/trust-credibility";

/**
 * Assembles bounded runtime facts for trust panels from graph + scoring prep (no server-only imports).
 */
export function buildTrustGraphScoringFacts(
  graph: OrganizationalRiskGraph,
  scores: OrganizationalRiskScorePrep,
  propagation: PropagationPrep,
  options?: { simulationRunCount?: number },
): TrustGraphScoringFacts {
  return {
    graphGeneratedAt: graph.generatedAt,
    nodeCount: graph.nodes.length,
    edgeCount: graph.edges.length,
    scoringWeightsVersion: scores.weightsVersion,
    preparedIndexWeightsVersion: scores.preparedRiskIndex.weightsVersion,
    organizationalRiskIndex: scores.organizationalRiskIndex,
    maxDependencyHops: propagation.maxDependencyHops,
    simulationRunCount: options?.simulationRunCount,
    simulationTemplateCatalogSize: SCENARIO_TEMPLATE_IDS.length,
  };
}
