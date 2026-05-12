/**
 * Prepared Risk Index — deterministic operational exposure composite (0–100).
 * Higher overall score = greater structural exposure / lower modeled preparedness.
 * All inputs are graph-derived or rule-based; no synthetic confidence or randomness.
 */

/** Increment when `PREPARED_RISK_CATEGORY_WEIGHTS` or category logic materially changes. */
export const PREPARED_RISK_WEIGHTS_VERSION = "2" as const;

export type PreparedRiskSubcategoryId =
  | "dependency_concentration"
  | "propagation_exposure"
  | "privileged_access_concentration"
  | "recovery_confidence"
  | "workflow_fragility"
  | "vendor_reliance"
  | "operational_redundancy"
  | "resilience_posture"
  | "compliance_amplification"
  | "structural_chokepoints";

export type PreparedRiskSubcategoryScore = {
  id: PreparedRiskSubcategoryId;
  /** Executive-readable dimension name */
  label: string;
  /**
   * 0–100 raw stress for this dimension (higher = more exposure).
   * Redundancy and resilience are inverted into “gap” stress so the scale stays consistent.
   */
  rawScore: number;
  /** Portfolio weight applied to this dimension (documented in engine; sums to 1 across categories) */
  weight: number;
  /** weight × rawScore, rounded — additive parts of the overall index */
  weightedContribution: number;
  /** Deterministic bullets tied to observed graph/exposure facts */
  observations: string[];
};

export type PreparedRiskIndexResult = {
  schemaVersion: "1";
  weightsVersion: typeof PREPARED_RISK_WEIGHTS_VERSION;
  /**
   * 0–100 composite — same semantic as `organizationalRiskIndex` (higher = more operational exposure).
   */
  overallScore: number;
  subcategories: PreparedRiskSubcategoryScore[];
  /** Drivers that increased exposure in this model slice */
  amplificationNarratives: string[];
  /** Factors that trimmed exposure (redundancy, controls, recovery proof) */
  resilienceOffsets: string[];
  /** Short operational observations for leadership scan */
  operationalObservations: string[];
};
