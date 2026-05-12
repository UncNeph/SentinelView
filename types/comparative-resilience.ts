/**
 * Comparative resilience — portable, versioned snapshots and deterministic deltas.
 * No external benchmarks or synthetic scores: only paired SentinelView model outputs.
 */

import type { OrganizationalExposureSnapshot } from "@/types/risk-graph";
import type {
  PreparedRiskIndexResult,
  PreparedRiskSubcategoryId,
} from "@/types/prepared-risk-index";
import type { ScenarioTemplateId, SimulationRunResult } from "@/types/simulation";

export type ResilienceComparisonSubjectKind =
  | "organization"
  | "business_unit"
  | "time_period"
  | "model_revision"
  | "simulation_run_set"
  | "organizational_structure";

/**
 * Caller-defined slice (e.g. BU id, ISO week, revision hash). Labels are display-only.
 */
export type ResilienceComparisonSubject = {
  kind: ResilienceComparisonSubjectKind;
  id: string;
  label: string;
  capturedAt: string;
};

/** Per-scenario metrics used for scenario comparison views — all from engine outputs */
export type ResilienceScenarioSnapshotMetrics = {
  scenarioId: ScenarioTemplateId;
  title: string;
  category: SimulationRunResult["category"];
  blastRadius: number;
  strainIndex: number;
  affectedCount: number;
  propagationMaxDepth: number;
  recoveryImpact: number;
  operationsImpact: number;
};

export type ResilienceComparableSnapshot = {
  schemaVersion: "1";
  subject: ResilienceComparisonSubject;
  organizationId: string;
  scoring: {
    organizationalRiskIndex: number;
    preparedRiskOverall: number;
    /** Scoring prep pipeline version */
    weightsVersion: string;
    preparedRiskWeightsVersion: PreparedRiskIndexResult["weightsVersion"];
    subcategoryRaws: Record<PreparedRiskSubcategoryId, number>;
    subcategoryWeighted: Record<PreparedRiskSubcategoryId, number>;
  };
  exposure: OrganizationalExposureSnapshot;
  propagation: {
    maxDependencyHops: number;
  };
  graphShape: {
    nodeCount: number;
    edgeCount: number;
  };
  simulationAggregate: {
    runCount: number;
    meanBlastRadius: number;
    meanStrainIndex: number;
    meanRecoveryImpact: number;
    meanOperationsImpact: number;
  };
  scenarios: readonly ResilienceScenarioSnapshotMetrics[];
};

/** Signed change; `percentDelta` null when baseline is zero */
export type ResilienceMetricDelta = {
  metricKey: string;
  label: string;
  baseline: number;
  current: number;
  absoluteDelta: number;
  percentDelta: number | null;
  /** For exposure-style metrics where lower values read as more favorable */
  favorableDirection: "lower_is_better" | "higher_is_better";
  interpretation: "improved" | "regressed" | "unchanged";
  sources: readonly string[];
};

export type ResiliencePostureComparison = {
  organizationalRiskIndex: ResilienceMetricDelta;
  preparedRiskOverall: ResilienceMetricDelta;
  subcategoryDeltas: readonly ResilienceMetricDelta[];
};

export type ResilienceConcentrationDelta = {
  dependencyHubCount: ResilienceMetricDelta;
  vendorNodes: ResilienceMetricDelta;
  highVendorConcentration: {
    baseline: boolean;
    current: boolean;
    interpretation: "improved" | "regressed" | "unchanged";
    sources: readonly string[];
  };
  privilegedAccessRisk: {
    baseline: OrganizationalExposureSnapshot["privilegedAccessRisk"];
    current: OrganizationalExposureSnapshot["privilegedAccessRisk"];
    interpretation: "improved" | "regressed" | "unchanged";
    sources: readonly string[];
  };
};

export type ResiliencePropagationComparison = {
  maxDependencyHops: ResilienceMetricDelta;
  /** Per matched scenario: depth and footprint */
  scenarioRows: readonly ScenarioPropagationComparisonRow[];
};

export type ScenarioPropagationComparisonRow = {
  scenarioId: ScenarioTemplateId;
  title: string;
  baselineMaxDepth: number | null;
  currentMaxDepth: number | null;
  depthDelta: number | null;
  baselineAffected: number | null;
  currentAffected: number | null;
  coverageDelta: number | null;
  sources: readonly string[];
};

export type ScenarioComparisonViewRow = {
  scenarioId: ScenarioTemplateId;
  title: string;
  category: SimulationRunResult["category"];
  baseline: {
    blastRadius: number;
    strainIndex: number;
    affectedCount: number;
    maxDepth: number;
    recoveryImpact: number;
  } | null;
  current: {
    blastRadius: number;
    strainIndex: number;
    affectedCount: number;
    maxDepth: number;
    recoveryImpact: number;
  } | null;
  blastPercentDelta: number | null;
  strainDelta: number | null;
  recoveryDelta: number | null;
  executiveLine: string;
  sources: readonly string[];
};

export type ResilienceStrainComparison = {
  meanStrainIndex: ResilienceMetricDelta;
  meanOperationsImpact: ResilienceMetricDelta;
};

export type ResilienceRecoveryConfidenceComparison = {
  recoveryConfidenceRaw: ResilienceMetricDelta;
  meanScenarioRecoveryImpact: ResilienceMetricDelta;
};

export type ResilienceComparisonResult = {
  schemaVersion: "1";
  comparedAt: string;
  baseline: ResilienceComparisonSubject;
  current: ResilienceComparisonSubject;
  longitudinalNotes: readonly string[];
  posture: ResiliencePostureComparison;
  concentration: ResilienceConcentrationDelta;
  propagation: ResiliencePropagationComparison;
  strain: ResilienceStrainComparison;
  recoveryConfidence: ResilienceRecoveryConfidenceComparison;
  scenarioView: readonly ScenarioComparisonViewRow[];
  executiveChangeSummaries: readonly {
    id: string;
    text: string;
    sources: readonly string[];
  }[];
};
