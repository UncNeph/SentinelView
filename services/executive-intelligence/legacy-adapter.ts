import type { ExecutiveIntelligenceBriefing } from "@/types/executive-intelligence";
import type { ExecutiveBriefing } from "@/types/narrative";

/**
 * Maps the full intelligence bundle to the compact dashboard shape.
 */
export function executiveBriefingFromIntelligence(
  intel: ExecutiveIntelligenceBriefing,
): ExecutiveBriefing {
  return {
    organizationName: intel.organizationName,
    generatedAt: intel.generatedAt,
    postureSummary: intel.operationalPosture.statement,
    priorityThemes: [...intel.scenarioPriorityThemes],
    resilienceNote: intel.resilienceOrientation.statement,
    suggestedMoves: [...intel.operationalStabilizationFraming.nextSteps],
  };
}
