import "server-only";

import type { OrganizationalRiskAnalysis } from "@/services/risk-engine/analyze-organization";
import type { ModeledPostureTier, ModeledPostureTierId } from "@/types/operational-benchmarking";
import type { PreparedRiskSubcategoryId } from "@/types/prepared-risk-index";

export function assignModeledPostureTier(analysis: OrganizationalRiskAnalysis): ModeledPostureTier {
  const sorted = [...analysis.scores.preparedRiskIndex.subcategories].sort(
    (a, b) => b.weightedContribution - a.weightedContribution || a.id.localeCompare(b.id),
  );
  const top = sorted[0]!;
  const second = sorted[1] ?? top;

  const topIds: PreparedRiskSubcategoryId[] = [top.id, second.id];

  const pick = (
    id: ModeledPostureTierId,
    label: string,
    rationale: string,
    dominant: readonly PreparedRiskSubcategoryId[],
  ): ModeledPostureTier => ({
    id,
    label,
    rationale,
    dominantSubcategories: dominant,
    sources: [
      "benchmark:posture_tier:weighted_contribution",
      `top1=${top.id}:${top.weightedContribution.toFixed(1)}`,
      `top2=${second.id}:${second.weightedContribution.toFixed(1)}`,
    ],
  });

  if (top.id === "recovery_confidence" || second.id === "recovery_confidence") {
    return pick(
      "recovery_assurance_led",
      "Recovery assurance–led posture",
      "Recovery confidence gap (or adjacent assurance load) is among the dominant weighted contributors — sequencing should treat restore evidence seriously in this slice.",
      topIds,
    );
  }
  if (top.id === "propagation_exposure") {
    return pick(
      "propagation_led",
      "Propagation-led posture",
      "Propagation exposure leads the weighted stack — cascade width and dependency reach dominate the modeled read.",
      topIds,
    );
  }
  if (
    ["dependency_concentration", "vendor_reliance", "structural_chokepoints"].includes(top.id) ||
    ["dependency_concentration", "vendor_reliance", "structural_chokepoints"].includes(second.id)
  ) {
    return pick(
      "concentration_led",
      "Concentration-led posture",
      "Dependency, vendor, or chokepoint dimensions rank at the top — hub and third-party load drive the portfolio narrative.",
      topIds,
    );
  }
  if (top.id === "privileged_access_concentration" || second.id === "privileged_access_concentration") {
    return pick(
      "identity_and_privilege_led",
      "Identity and privilege–led posture",
      "Privileged access concentration is structurally prominent — identity sequencing competes with pure topology work.",
      topIds,
    );
  }

  return pick(
    "balanced_stress",
    "Balanced multi-dimension stress",
    "No single dimension dominates the weighted stack beyond the default margin — interventions should still follow sub-score ordering, not a single-theme shortcut.",
    topIds,
  );
}
