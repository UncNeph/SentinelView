import "server-only";

import type { RemediationPrioritizationBundle } from "@/types/remediation-prioritization";
import type { OperationalImprovementPathway } from "@/types/resilience-journey";
import type { PreparedRiskSubcategoryId } from "@/types/prepared-risk-index";
import type { RemediationCategory } from "@/types/simulation";

const CATEGORY_TO_SUBS: Partial<Record<RemediationCategory, PreparedRiskSubcategoryId[]>> = {
  identity: ["privileged_access_concentration", "operational_redundancy"],
  access: ["privileged_access_concentration", "propagation_exposure"],
  resilience: ["recovery_confidence", "resilience_posture", "operational_redundancy"],
  vendor: ["vendor_reliance", "dependency_concentration"],
  governance: ["compliance_amplification", "workflow_fragility"],
};

export function buildOperationalImprovementPathways(
  bundle: RemediationPrioritizationBundle,
): OperationalImprovementPathway[] {
  return bundle.entries.slice(0, 8).map((e) => ({
    id: `remediation_rank_${e.rank}`,
    title: e.title,
    priorityRank: e.rank,
    rationaleLines: [e.rationale, ...e.explainability.lines, ...e.explainability.structuralSignals],
    relatedSubcategories: [...(CATEGORY_TO_SUBS[e.category] ?? ["structural_chokepoints"])],
    sources: [
      "remediation_prioritization:entry",
      `category=${e.category}`,
      `leverage=${e.leverageClass}`,
      ...e.contributingScenarioIds.map((id) => `scenario=${id}`),
    ],
  }));
}
