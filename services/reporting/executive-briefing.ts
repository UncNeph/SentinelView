import { buildExecutiveIntelligenceBriefing } from "@/services/executive-intelligence/build-executive-intelligence-briefing";
import { executiveBriefingFromIntelligence } from "@/services/executive-intelligence/legacy-adapter";

import type { OrganizationalRiskAnalysis } from "@/services/risk-engine/analyze-organization";
import type { ExecutiveBriefing } from "@/types/narrative";
import type { SimulationRunResult } from "@/types/simulation";

export type ComposeExecutiveBriefingInput = {
  organizationId: string;
  organizationName: string;
  analysis: OrganizationalRiskAnalysis;
  simulations: readonly SimulationRunResult[];
};

/**
 * Compact executive briefing for dashboard surfaces — backed by the full intelligence engine.
 */
export function composeExecutiveBriefing(input: ComposeExecutiveBriefingInput): ExecutiveBriefing {
  const intelligence = buildExecutiveIntelligenceBriefing(input);
  return executiveBriefingFromIntelligence(intelligence);
}
