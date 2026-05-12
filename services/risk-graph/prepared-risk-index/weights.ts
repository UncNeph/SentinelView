import type { PreparedRiskSubcategoryId } from "@/types/prepared-risk-index";

/**
 * Documented portfolio weights — sum must remain 1. Tune here only; categories implement the raw signals.
 */
export const PREPARED_RISK_CATEGORY_WEIGHTS: Record<PreparedRiskSubcategoryId, number> = {
  dependency_concentration: 0.12,
  propagation_exposure: 0.11,
  privileged_access_concentration: 0.1,
  recovery_confidence: 0.11,
  workflow_fragility: 0.1,
  vendor_reliance: 0.11,
  operational_redundancy: 0.09,
  resilience_posture: 0.1,
  compliance_amplification: 0.08,
  structural_chokepoints: 0.08,
};

export function assertWeightsSumToOne(): void {
  const sum = Object.values(PREPARED_RISK_CATEGORY_WEIGHTS).reduce((a, b) => a + b, 0);
  if (Math.abs(sum - 1) > 1e-6) {
    throw new Error(`Prepared risk weights must sum to 1, got ${sum}`);
  }
}
