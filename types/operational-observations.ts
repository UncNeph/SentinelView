/**
 * Rules-based operational observation engine — deterministic statements with citeable sources.
 * No LLM output: all strings are composed from thresholds and engine fields.
 */

export type OperationalObservationCategory =
  | "concentration"
  | "dependency"
  | "propagation"
  | "resilience"
  | "amplification"
  | "strain"
  | "vendor_recovery"
  | "privilege"
  | "compliance_workflow"
  | "coordination";

export type OperationalObservation = {
  /** Stable rule id for regression and UI keys */
  id: string;
  category: OperationalObservationCategory;
  /** Single concise sentence — executive scan */
  statement: string;
  /**
   * Citeable inputs, e.g. `pri:propagation_exposure`, `exposure:privilegedAccessRisk=high`,
   * `sim:meanStrain=2.9`.
   */
  sources: readonly string[];
  /** Higher sorts first after deduplication */
  priority: number;
};

export type OperationalObservationBundle = {
  schemaVersion: "1";
  observations: readonly OperationalObservation[];
};
