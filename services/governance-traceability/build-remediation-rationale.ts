import "server-only";

import type { RemediationRationaleTraceRow } from "@/types/governance-traceability";
import type { RemediationPrioritizationBundle } from "@/types/remediation-prioritization";

export function buildRemediationRationaleRows(
  bundle: RemediationPrioritizationBundle,
): RemediationRationaleTraceRow[] {
  if (bundle.entries.length === 0) {
    return [];
  }
  return bundle.entries.map((e) => ({
    rank: e.rank,
    title: e.title,
    category: e.category,
    simulationRationale: e.rationale,
    prioritizationExplainLines: [...e.explainability.lines, ...e.explainability.structuralSignals],
    contributingScenarioIds: [...e.contributingScenarioIds],
    leverageClass: e.leverageClass,
    compositeScore: e.compositeScore,
  }));
}
