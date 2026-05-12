/**
 * Governance & traceability — structured, reviewable metadata derived from
 * deterministic SentinelView engines only. No generative or opaque reasoning.
 */

import type { PreparedRiskSubcategoryId } from "@/types/prepared-risk-index";
import type { GraphEdgeKind, GraphNodeId } from "@/types/risk-graph";
import type { PropagationRuleKind } from "@/types/operational-propagation";
import type { ScenarioTemplateId } from "@/types/simulation";

export type GovernanceSchemaVersion = "1";

/** Which deterministic surfaces contributed material to this package. */
export type ExplainabilityCalculationSurface =
  | "prepared_risk_index"
  | "organizational_node_heat"
  | "propagation_prep"
  | "operational_propagation"
  | "scenario_framework"
  | "simulation_templates"
  | "remediation_ranking"
  | "remediation_prioritization_bundle"
  | "organizational_memory";

export type ExplainabilityMetadata = {
  schemaVersion: GovernanceSchemaVersion;
  /** All values reproducible from graph + profiling + template definitions. */
  deterministicExecution: true;
  calculationSurfaces: readonly ExplainabilityCalculationSurface[];
  /** Explicit non-claims for audit readers. */
  nonClaims: readonly string[];
};

export type GraphProvenanceFingerprint = {
  algorithm: "sha256-trunc16";
  hash16: string;
  organizationId: string;
  graphGeneratedAt: string;
  nodeCount: number;
  edgeCount: number;
};

export type EngineIdentity = {
  preparedRiskWeightsVersion: string;
  organizationalScoringPrepVersion: string;
  simulationResultSchemaVersion: "1";
  operationalPropagationSchemaVersion: "1";
};

/** One row per completed simulation at capture time — inputs & identity, not SIEM noise. */
export type SimulationProvenanceRecord = {
  scenarioId: ScenarioTemplateId;
  title: string;
  runAt: string;
  graphFingerprintHash16: string;
  applicabilityNarrative: string;
  seedNodeCount: number;
  seedNodeIdsSample: readonly GraphNodeId[];
  scoringHookSnapshotCount: number;
  blastRadiusScore: number;
  blastAffectedCount: number;
  operationalStrainIndex: number;
  propagationMaxDepth: number;
  weaknessKeys: readonly string[];
};

export type ScoringSubcategoryTraceRow = {
  id: PreparedRiskSubcategoryId;
  label: string;
  rawScore: number;
  weight: number;
  weightedContribution: number;
  /** Deterministic observation bullets from category scorers. */
  observationCount: number;
};

export type ScoringTraceabilityLedger = {
  organizationalRiskIndex: number;
  preparedRiskOverall: number;
  weightsVersion: string;
  subcategories: readonly ScoringSubcategoryTraceRow[];
  /** How portfolio propagation prep constrained scoring inputs. */
  propagationPrepSummary: {
    maxDependencyHops: number;
    reachabilitySeedCount: number;
    forwardAdjacencyEntries: number;
  };
  /** Documented blend for per-node heat (orthogonal to portfolio index). */
  nodeHeatBlendReference: string;
};

export type PropagationReasoningLogEntry = {
  kind: "widening" | "amplification" | "dampening" | "footprint" | "blast_rationale";
  text: string;
  ruleId?: string;
  ruleKind?: PropagationRuleKind;
  nodeId?: GraphNodeId;
  edgeId?: string;
};

export type PropagationReasoningLog = {
  scenarioId: ScenarioTemplateId;
  scenarioTitle: string;
  originSummary: string;
  entries: readonly PropagationReasoningLogEntry[];
  edgeFootprintSample: readonly {
    edgeId: string;
    kind: GraphEdgeKind;
    traversalCount: number;
    meanTransfer: number;
  }[];
};

export type OperationalObservationSource = {
  text: string;
  lineage:
    | { kind: "prepared_subcategory_observation"; subcategoryId: PreparedRiskSubcategoryId }
    | { kind: "prepared_portfolio_line"; reference: "amplificationNarratives" | "resilienceOffsets" }
    | { kind: "prepared_portfolio_scan"; reference: "operationalObservations" };
};

export type RemediationRationaleTraceRow = {
  rank: number;
  title: string;
  category: string;
  /** Template- or engine-authored deterministic copy. */
  simulationRationale: string;
  /** From cross-run prioritization bundle when available. */
  prioritizationExplainLines: readonly string[];
  contributingScenarioIds: readonly ScenarioTemplateId[];
  leverageClass?: string;
  compositeScore?: number;
};

export type DeterministicExecutionStep = {
  order: number;
  phase: string;
  detail: string;
};

export type DeterministicExecutionTrace = {
  scenarioId: ScenarioTemplateId;
  steps: readonly DeterministicExecutionStep[];
  assumptionLines: readonly string[];
};

export type HistoricalExecutionReference = {
  kind: "organization_memory_capture";
  entryId: string;
  capturedAt: string;
  triggerKind: string;
  label: string | null;
  preparedRiskIndexAtCapture: number | null;
  simulationRunCount: number;
};

export type SimulationAuditHistoryEntry = {
  capturedAt: string;
  source: "organization_memory";
  entryId: string;
  triggerKind: string;
  label: string | null;
  completedSimulations: number;
  skippedTemplates: number;
  meanBlastScore: number | null;
  meanStrainIndex: number | null;
};

export type GovernanceReviewPackage = {
  schemaVersion: GovernanceSchemaVersion;
  generatedAt: string;
  organizationId: string;
  explainability: ExplainabilityMetadata;
  engineIdentity: EngineIdentity;
  graphFingerprint: GraphProvenanceFingerprint;
  scoring: ScoringTraceabilityLedger;
  simulationProvenance: readonly SimulationProvenanceRecord[];
  propagationLogs: readonly PropagationReasoningLog[];
  observationSources: readonly OperationalObservationSource[];
  remediationRationale: readonly RemediationRationaleTraceRow[];
  executionTraces: readonly DeterministicExecutionTrace[];
  historicalReferences: readonly HistoricalExecutionReference[];
  auditHistory: readonly SimulationAuditHistoryEntry[];
  remediationPortfolioNote: string;
  remediationMethodologyNote: string;
};
