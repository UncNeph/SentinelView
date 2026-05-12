/**
 * Deterministic thresholds for journey bands and stage copy.
 * Adjust only when Prepared Risk Index or exposure contracts change materially.
 */

import type { PreparedRiskSubcategoryId } from "@/types/prepared-risk-index";
import type { MaturityProgressionStageId } from "@/types/resilience-journey";

export const BAND_ACUTE_MIN = 72;
export const BAND_ELEVATED_MIN = 58;
export const BAND_MODERATE_MIN = 45;

export function bandFromRawScore(raw0to100: number): "acute" | "elevated" | "moderate" | "controlled" {
  if (raw0to100 >= BAND_ACUTE_MIN) return "acute";
  if (raw0to100 >= BAND_ELEVATED_MIN) return "elevated";
  if (raw0to100 >= BAND_MODERATE_MIN) return "moderate";
  return "controlled";
}

export type StageTemplate = {
  id: MaturityProgressionStageId;
  title: string;
  operationalIntent: string;
  linkedSubcategories: readonly PreparedRiskSubcategoryId[];
  exitCriteria: readonly string[];
};

export const MATURITY_STAGE_TEMPLATES: readonly StageTemplate[] = [
  {
    id: "orient",
    title: "Orient the operating picture",
    operationalIntent:
      "Leadership and operators share the same graph-backed read of where work concentrates and what the model flags as exposed.",
    linkedSubcategories: [
      "dependency_concentration",
      "structural_chokepoints",
      "propagation_exposure",
    ],
    exitCriteria: [
      "Organizational risk graph is materialized for the tenant.",
      "Prepared risk index and exposure snapshot are available for review.",
    ],
  },
  {
    id: "constrain",
    title: "Constrain cascade spread",
    operationalIntent:
      "Reduce how far operational strain can propagate through modeled dependencies before investments harden specific nodes.",
    linkedSubcategories: ["propagation_exposure", "workflow_fragility", "operational_redundancy"],
    exitCriteria: [
      "Propagation exposure sub-score sits below the elevated band in the current model slice.",
      "Redundancy signals are not simultaneously in the acute band with propagation.",
    ],
  },
  {
    id: "consolidate",
    title: "Consolidate load and third-party concentration",
    operationalIntent:
      "Address dependency hubs and vendor concentration so shared calendars and runbooks carry less undivided load.",
    linkedSubcategories: [
      "dependency_concentration",
      "vendor_reliance",
      "structural_chokepoints",
    ],
    exitCriteria: [
      "Dependency concentration and vendor reliance sub-scores are outside the acute band.",
      "Vendor concentration flag from exposure is not stuck in the high-risk bucket without compensating controls modeled.",
    ],
  },
  {
    id: "assure",
    title: "Assure recovery and compliance load",
    operationalIntent:
      "Lift recovery confidence and keep compliance amplification from compounding delivery drag in the same window.",
    linkedSubcategories: ["recovery_confidence", "compliance_amplification", "resilience_posture"],
    exitCriteria: [
      "Recovery confidence gap is outside the acute band.",
      "Compliance amplification is not the dominant weighted contributor alongside recovery stress.",
    ],
  },
  {
    id: "sustain",
    title: "Sustain operating discipline",
    operationalIntent:
      "Operate with repeatable capture and compare habits so posture drift is visible before it re-enters acute bands.",
    linkedSubcategories: ["resilience_posture", "operational_redundancy", "recovery_confidence"],
    exitCriteria: [
      "Organizational risk index is below the elevated band for this model revision.",
      "Memory or compare workflows exist to evidence movement over time, not only a point-in-time score.",
    ],
  },
] as const;

export function invertStressToCompletion(raw: number): number {
  return Math.min(100, Math.max(0, Math.round(100 - raw)));
}
