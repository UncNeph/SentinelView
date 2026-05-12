/**
 * Resilience journey — operational maturity as an evolving posture, not a static label.
 * All signals are derived from deterministic SentinelView scoring and memory trends.
 */

import type { PreparedRiskSubcategoryId } from "@/types/prepared-risk-index";

export type ResilienceJourneySchemaVersion = "1";

/** Ordered operational phases for visualization (left → right). */
export type MaturityProgressionStageId =
  | "orient"
  | "constrain"
  | "consolidate"
  | "assure"
  | "sustain";

export type MaturityProgressionStage = {
  id: MaturityProgressionStageId;
  /** Operational name — not a vendor maturity “level”. */
  title: string;
  /** What this phase means in delivery terms. */
  operationalIntent: string;
  /** 0–100 how far the modeled organization sits toward completing this phase’s exit criteria. */
  completionPercent: number;
  /** Which PRI dimensions most influence this phase for this org. */
  linkedSubcategories: readonly PreparedRiskSubcategoryId[];
  /** Plain-language exit criteria (deterministic checks reference these strings). */
  exitCriteria: readonly string[];
};

export type ResilienceMilestone = {
  id: string;
  title: string;
  achieved: boolean;
  /** Why the engine marked achieved / not achieved. */
  rationale: string;
  sources: readonly string[];
};

export type StabilizationPathwayStep = {
  order: number;
  action: string;
  /** Trace back to engine surface. */
  sourceRef: string;
};

export type StabilizationPathway = {
  id: string;
  title: string;
  operationalFraming: string;
  /** readiness from thresholds, not sentiment. */
  readiness: "not_started" | "in_progress" | "strengthened";
  steps: readonly StabilizationPathwayStep[];
  sources: readonly string[];
};

export type OperationalMaturityDimension = {
  id: PreparedRiskSubcategoryId | "organizational_risk_index" | "mean_scenario_blast";
  label: string;
  /** 0–100 where higher = more exposure / strain in model terms (aligned with PRI semantics). */
  exposureSignal: number;
  /** Band for journey copy — deterministic bucket. */
  band: "acute" | "elevated" | "moderate" | "controlled";
  interpretation: string;
  sources: readonly string[];
};

export type ConcentrationJourneyWaypoint = {
  order: number;
  label: string;
  metric: string;
  valueDisplay: string;
  /** Whether modeled posture at this waypoint is tightening or still loose. */
  posture: "tightening_needed" | "watch" | "acceptable";
  sources: readonly string[];
};

export type RecoveryConfidenceProgression = {
  /** Prepared subcategory raw 0–100 (gap framing in engine). */
  rawScore: number;
  weightedContribution: number;
  band: "acute" | "elevated" | "moderate" | "controlled";
  /** Ordered checkpoints for the journey narrative. */
  waypoints: readonly {
    label: string;
    satisfied: boolean;
    detail: string;
  }[];
  sources: readonly string[];
};

export type ResilienceTrendInterpretation = {
  /** When memory is thin, still deterministic copy. */
  summaryLines: readonly string[];
  windowCaptureCount: number;
  /** Pairwise counts from organizational memory trend helper when available. */
  indexImprovedSteps: number | null;
  indexRegressedSteps: number | null;
  sources: readonly string[];
};

export type OperationalImprovementPathway = {
  id: string;
  title: string;
  priorityRank: number;
  /** From prioritization / prepared signals — verifiable strings only. */
  rationaleLines: readonly string[];
  relatedSubcategories: readonly PreparedRiskSubcategoryId[];
  sources: readonly string[];
};

export type StrategicResilienceNarrative = {
  id: string;
  headline: string;
  paragraphs: readonly string[];
  sources: readonly string[];
};

export type ResilienceJourneyFramework = {
  schemaVersion: ResilienceJourneySchemaVersion;
  generatedAt: string;
  organizationId: string;
  /** Where the model places emphasis today (index into progression). */
  activeStageIndex: number;
  progressionStages: readonly MaturityProgressionStage[];
  milestones: readonly ResilienceMilestone[];
  stabilizationPathways: readonly StabilizationPathway[];
  operationalMaturityMap: readonly OperationalMaturityDimension[];
  concentrationJourney: readonly ConcentrationJourneyWaypoint[];
  recoveryConfidence: RecoveryConfidenceProgression;
  trend: ResilienceTrendInterpretation;
  improvementPathways: readonly OperationalImprovementPathway[];
  strategicNarratives: readonly StrategicResilienceNarrative[];
  /** Single scalar for viz: distance from modeled fragility toward sustainment band. */
  overallJourneyAdvancePercent: number;
  methodologyNote: string;
};
