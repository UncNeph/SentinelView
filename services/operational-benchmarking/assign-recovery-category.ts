import "server-only";

import { bandFromRawScore } from "@/services/resilience-journey/constants";

import type { OrganizationalRiskAnalysis } from "@/services/risk-engine/analyze-organization";
import type { RecoveryConfidenceCategory } from "@/types/operational-benchmarking";

export function assignRecoveryConfidenceCategory(
  analysis: OrganizationalRiskAnalysis,
): RecoveryConfidenceCategory {
  const sub = analysis.scores.preparedRiskIndex.subcategories.find(
    (s) => s.id === "recovery_confidence",
  )!;
  const band = bandFromRawScore(sub.rawScore);
  const rationale =
    band === "acute"
      ? "Recovery confidence gap raw sits in the acute internal band — modeled restore sequencing uncertainty is structurally prominent."
      : band === "elevated"
        ? "Recovery confidence gap is elevated — treat assurance evidence as a sequencing co-priority with topology work."
        : band === "moderate"
          ? "Recovery confidence gap is moderate — monitor alongside compliance amplification when both trend high."
          : "Recovery confidence gap reads controlled in this slice relative to other portfolio contributors.";

  return {
    band,
    rawScore: sub.rawScore,
    weightedContribution: sub.weightedContribution,
    rationale,
    sources: ["benchmark:recovery_confidence", "prepared_risk_index:recovery_confidence", `raw=${sub.rawScore}`],
  };
}
