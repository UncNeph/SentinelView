import "server-only";

import {
  PREP_RAW_LOW_MAX,
  PREP_RAW_MID_MAX,
} from "@/services/operational-benchmarking/rubric";

import type { OrganizationalRiskAnalysis } from "@/services/risk-engine/analyze-organization";
import type {
  PreparednessDistributionBin,
  PreparednessDistributionModel,
} from "@/types/operational-benchmarking";

function binForRaw(raw: number): PreparednessDistributionBin {
  if (raw <= PREP_RAW_LOW_MAX) return "low_raw";
  if (raw <= PREP_RAW_MID_MAX) return "mid_raw";
  return "high_raw";
}

export function buildPreparednessDistributionModel(
  analysis: OrganizationalRiskAnalysis,
): PreparednessDistributionModel {
  const counts: Record<PreparednessDistributionBin, number> = {
    low_raw: 0,
    mid_raw: 0,
    high_raw: 0,
  };

  const perSubcategory = analysis.scores.preparedRiskIndex.subcategories.map((s) => {
    const bin = binForRaw(s.rawScore);
    counts[bin] += 1;
    return {
      id: s.id,
      label: s.label,
      rawScore: s.rawScore,
      bin,
    };
  });

  return {
    counts,
    binDefinitions: [
      {
        bin: "low_raw",
        rawMinExclusive: null,
        rawMaxInclusive: PREP_RAW_LOW_MAX,
        description: `Raw sub-score 0–${PREP_RAW_LOW_MAX} inclusive (lower modeled stress on that dimension).`,
      },
      {
        bin: "mid_raw",
        rawMinExclusive: PREP_RAW_LOW_MAX,
        rawMaxInclusive: PREP_RAW_MID_MAX,
        description: `Raw sub-score ${PREP_RAW_LOW_MAX + 1}–${PREP_RAW_MID_MAX} inclusive (middle internal band).`,
      },
      {
        bin: "high_raw",
        rawMinExclusive: PREP_RAW_MID_MAX,
        rawMaxInclusive: 100,
        description: `Raw sub-score ${PREP_RAW_MID_MAX + 1}–100 inclusive (upper internal band).`,
      },
    ],
    perSubcategory,
    sources: ["benchmark:preparedness_distribution", "prepared_risk_index:subcategories"],
  };
}
