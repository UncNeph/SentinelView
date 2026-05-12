import type { OperationalLayerId } from "@/types/operational-layers";
import type { OperationalPropagationResult } from "@/types/operational-propagation";
import type { GraphNodeId } from "@/types/risk-graph";
import type { ScenarioExecutionTrace, ScenarioPlaybackAuthoringHints } from "@/types/scenario-framework";

export const SCENARIO_TEMPLATE_IDS = [
  "phishing-compromise",
  "ransomware-escalation",
  "weak-mfa-exposure",
  "vendor-outage",
  "backup-failure",
  "privileged-access-misuse",
] as const;

export type ScenarioTemplateId = (typeof SCENARIO_TEMPLATE_IDS)[number];

export function isScenarioTemplateId(value: string): value is ScenarioTemplateId {
  return (SCENARIO_TEMPLATE_IDS as readonly string[]).includes(value);
}

export type SimulationCategory = "security" | "operational" | "compliance";

export type WeaknessSignal = {
  id: string;
  /** Stable key for templates (e.g. weak_mfa_surface) */
  key: string;
  severity: 1 | 2 | 3 | 4 | 5;
  title: string;
  detail: string;
  relatedNodeIds: GraphNodeId[];
  /** Operational lenses this weakness structurally stresses */
  operationalLayerIds?: readonly OperationalLayerId[];
};

export type EscalationMechanism =
  | "credential_compromise"
  | "lateral_movement"
  | "privilege_abuse"
  | "data_impact"
  | "service_degradation"
  | "vendor_dependency"
  | "recovery_stress"
  | "governance_gap";

export type EscalationStep = {
  order: number;
  title: string;
  narrative: string;
  mechanism: EscalationMechanism;
  affectedNodeIds: GraphNodeId[];
};

export type ImpactDimension = "operations" | "revenue" | "compliance" | "recovery";

/** 0–5 deterministic intensity per dimension */
export type OperationalImpactModel = Record<ImpactDimension, number>;

export type CascadingImpactSummary = {
  /** Nodes reachable from scenario seeds within propagation window */
  affectedNodeIds: GraphNodeId[];
  affectedByKind: Record<string, number>;
  /** Ordered cascade narrative lines */
  cascadeNarrative: string[];
};

export type BlastRadiusEstimate = {
  /** 0–100 normalized estimate */
  score: number;
  /** Count of distinct nodes in scope */
  affectedCount: number;
  /** Executive-readable explanation */
  summary: string;
};

export type RemediationCategory =
  | "identity"
  | "resilience"
  | "vendor"
  | "access"
  | "governance";

export type RemediationPriority = {
  rank: number;
  title: string;
  rationale: string;
  category: RemediationCategory;
  /** What graph elements this action would harden */
  targetNodeIds: GraphNodeId[];
  /** 0–100 for ordering */
  priorityScore: number;
};

export type SimulationRunResult = {
  schemaVersion: "1";
  scenarioId: ScenarioTemplateId;
  title: string;
  category: SimulationCategory;
  organizationId: string;
  runAt: string;
  /** Why the engine selected / ran this scenario */
  applicabilityNarrative: string;
  weaknesses: WeaknessSignal[];
  escalation: EscalationStep[];
  impact: OperationalImpactModel;
  cascading: CascadingImpactSummary;
  blastRadius: BlastRadiusEstimate;
  /**
   * Deterministic operational strain propagation — dependency stress, not threat pathing.
   * Composable rules produce explainable amplification, concentration, and resilience dampening.
   */
  operationalPropagation: OperationalPropagationResult;
  remediations: RemediationPriority[];
  /** Deterministic plain-language rollup */
  executiveSummary: string;
  /** Structured explainability from the scenario definition framework */
  scenarioExecutionTrace?: ScenarioExecutionTrace;
  /** Deterministic playback metadata for future UI layers */
  playbackAuthoringHints?: ScenarioPlaybackAuthoringHints;
};
