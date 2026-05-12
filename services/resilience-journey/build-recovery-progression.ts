import "server-only";

import { bandFromRawScore } from "@/services/resilience-journey/constants";

import type { OrganizationalRiskAnalysis } from "@/services/risk-engine/analyze-organization";
import type { RecoveryConfidenceProgression } from "@/types/resilience-journey";

export function buildRecoveryConfidenceProgression(
  analysis: OrganizationalRiskAnalysis,
): RecoveryConfidenceProgression {
  const sub = analysis.scores.preparedRiskIndex.subcategories.find(
    (s) => s.id === "recovery_confidence",
  )!;
  const raw = sub.rawScore;
  const band = bandFromRawScore(raw);

  const waypoints = [
    {
      label: "Restore evidence modeled",
      satisfied: raw < 62,
      detail: "Recovery confidence raw below 62 indicates the modeled gap is not in the acute band.",
    },
    {
      label: "Recovery not paired with acute compliance amplification",
      satisfied: (() => {
        const comp = analysis.scores.preparedRiskIndex.subcategories.find(
          (s) => s.id === "compliance_amplification",
        )!;
        return !(raw >= 58 && comp.rawScore >= 65);
      })(),
      detail:
        "When recovery and compliance amplification are both high, assurance workload stacks on delivery drag — sequencing is explicit in the model read.",
    },
    {
      label: "Operational redundancy not simultaneously acute",
      satisfied: (() => {
        const red = analysis.scores.preparedRiskIndex.subcategories.find(
          (s) => s.id === "operational_redundancy",
        )!;
        return !(raw >= 58 && red.rawScore >= 70);
      })(),
      detail: "Acute redundancy gap alongside recovery stress signals a narrower restore path in the graph slice.",
    },
  ];

  return {
    rawScore: raw,
    weightedContribution: sub.weightedContribution,
    band,
    waypoints,
    sources: ["prepared_risk_index:recovery_confidence", "prepared_risk_index:cross_checks"],
  };
}
