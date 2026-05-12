/**
 * Operational benchmarking — internal rubrics and self-history only.
 * No industry peers, no fabricated statistics, no external baselines.
 */

import type { PreparedRiskSubcategoryId } from "@/types/prepared-risk-index";

export type OperationalBenchmarkingSchemaVersion = "1";

/** SentinelView-defined portfolio band (not an industry label). */
export type InternalResilienceBand = "acute" | "elevated" | "moderate" | "controlled";

/** Posture emphasis tier from dominant weighted contributors (model-internal). */
export type ModeledPostureTierId =
  | "concentration_led"
  | "propagation_led"
  | "recovery_assurance_led"
  | "identity_and_privilege_led"
  | "balanced_stress";

export type ModeledPostureTier = {
  id: ModeledPostureTierId;
  label: string;
  rationale: string;
  dominantSubcategories: readonly PreparedRiskSubcategoryId[];
  sources: readonly string[];
};

export type PropagationDepthBand = {
  id: "tight" | "moderate" | "extended";
  label: string;
  /** From graph prep max hops (SentinelView rubric). */
  maxDependencyHops: number;
  rationale: string;
  sources: readonly string[];
};

export type ScenarioDepthAggregate = {
  meanMaxDepth: number | null;
  maxObservedDepth: number | null;
  band: PropagationDepthBand["id"] | "unknown";
  rationale: string;
  sources: readonly string[];
};

export type ConcentrationExposureRange = {
  id: "low" | "moderate" | "high" | "acute";
  label: string;
  rationale: string;
  signals: {
    dependencyConcentrationRaw: number;
    vendorRelianceRaw: number;
    highVendorConcentrationFlag: boolean;
    dependencyHubCount: number;
  };
  sources: readonly string[];
};

export type RecoveryConfidenceCategory = {
  band: InternalResilienceBand;
  rawScore: number;
  weightedContribution: number;
  rationale: string;
  sources: readonly string[];
};

export type OperationalMaturityGrouping = {
  id: "establish" | "stabilize" | "reinforce" | "sustain_internal_rubric";
  label: string;
  rationale: string;
  /** Portfolio index placement in internal maturity rubric (not CMMI, not AI). */
  organizationalRiskIndex: number;
  sources: readonly string[];
};

export type PreparednessDistributionBin = "low_raw" | "mid_raw" | "high_raw";

export type PreparednessDistributionModel = {
  /** Count of Prepared Risk subcategories (10) in each bin by raw score. */
  counts: Record<PreparednessDistributionBin, number>;
  binDefinitions: readonly {
    bin: PreparednessDistributionBin;
    rawMinExclusive: number | null;
    rawMaxInclusive: number | null;
    description: string;
  }[];
  perSubcategory: readonly {
    id: PreparedRiskSubcategoryId;
    label: string;
    rawScore: number;
    bin: PreparednessDistributionBin;
  }[];
  sources: readonly string[];
};

export type ResilienceTrendPositioning = {
  /**
   * Among organizational memory captures only: share of captures where stored PRI was
   * strictly higher (worse) than the current read — higher means current sits better vs your own past.
   */
  shareOfCapturesWherePriExceededCurrent: number | null;
  captureCount: number;
  /** PRI values from memory captures in chronological order (oldest → newest). */
  historicalPriSeries: readonly number[];
  currentPri: number;
  interpretation: readonly string[];
  sources: readonly string[];
};

export type BenchmarkAssignment = {
  metricKey: string;
  label: string;
  value: string | number;
  bandOrTier: string;
  rationale: string;
  sources: readonly string[];
};

export type OperationalBenchmarkingFramework = {
  schemaVersion: OperationalBenchmarkingSchemaVersion;
  generatedAt: string;
  organizationId: string;
  methodology: readonly string[];
  nonClaims: readonly string[];
  internalResilienceBand: {
    band: InternalResilienceBand;
    organizationalRiskIndex: number;
    rationale: string;
    thresholdReference: string;
    sources: readonly string[];
  };
  modeledPostureTier: ModeledPostureTier;
  propagationDepth: PropagationDepthBand;
  scenarioDepthAggregate: ScenarioDepthAggregate;
  concentrationExposure: ConcentrationExposureRange;
  recoveryConfidence: RecoveryConfidenceCategory;
  operationalMaturityGrouping: OperationalMaturityGrouping;
  preparednessDistribution: PreparednessDistributionModel;
  trendPositioning: ResilienceTrendPositioning;
  /** Flat index of explainable assignments for tables/exports. */
  assignmentIndex: readonly BenchmarkAssignment[];
};
