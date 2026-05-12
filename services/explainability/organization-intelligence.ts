import { explainPreparedRiskIndex } from "@/services/explainability/preparedness-scoring";
import { composeStructuralReasoningBrief } from "@/services/explainability/structural-reasoning";
import { normalizeOperationalText } from "@/services/explainability/text";
import { buildOperationalObservationBundle } from "@/services/operational-observations";

import type { OrganizationalRiskAnalysis } from "@/services/risk-engine/analyze-organization";
import type { OrganizationOperationalIntelligence } from "@/types/explainability";
import type { SimulationRunResult } from "@/types/simulation";

/**
 * Organization-wide operational intelligence synthesis from analysis and optional simulations.
 */
export function composeOrganizationOperationalIntelligence(
  analysis: OrganizationalRiskAnalysis,
  simulations?: readonly SimulationRunResult[],
): OrganizationOperationalIntelligence {
  const structural = composeStructuralReasoningBrief(analysis.graph, analysis.exposure);
  const preparedness = explainPreparedRiskIndex(analysis.scores.preparedRiskIndex);
  const observationEngine = buildOperationalObservationBundle(analysis, simulations);

  let simulationThemes: string[] | undefined;
  if (simulations && simulations.length > 0) {
    const sorted = [...simulations].sort(
      (a, b) => b.blastRadius.score - a.blastRadius.score || a.title.localeCompare(b.title),
    );
    simulationThemes = sorted.slice(0, 4).map((r) =>
      normalizeOperationalText(
        `${r.title}: blast ${r.blastRadius.score}/100, ${r.operationalPropagation.affectedNodeIds.length} nodes in propagation scope.`,
      ),
    );
  }

  return {
    schemaVersion: "1",
    structural,
    preparedness,
    simulationThemes,
    observationEngine,
  };
}
