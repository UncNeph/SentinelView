import type { GraphNodeId } from "@/types/risk-graph";
import type { PropagationRuleKind } from "@/types/operational-propagation";
import type { SimulationPlaybackPhaseId } from "@/types/simulation-playback";
import type {
  EscalationMechanism,
  EscalationStep,
  ImpactDimension,
  RemediationCategory,
  ScenarioTemplateId,
  SimulationCategory,
} from "@/types/simulation";

/** Operational strain lenses — explainability tags, not separate scoring engines */
export type OperationalStrainCategoryId =
  | "delivery_drag"
  | "coordination_load"
  | "vendor_concentration"
  | "identity_dependency"
  | "recovery_uncertainty"
  | "assurance_load"
  | "revenue_timing"
  | "governance_friction";

export type ApplicabilityMode = "all" | "any";

export type ApplicabilityRule =
  | {
      kind: "min_modeled_users";
      min: number;
      passNarrative: string;
      failNarrative: string;
    }
  | {
      kind: "weakness_any_or_identity_posture";
      weaknessKeys: readonly string[];
      orWeakIdentityPosture: boolean;
      passNarrative: string;
      failNarrative: string;
    }
  | {
      kind: "has_identity_or_erp_or_backup_stress";
      passNarrative: string;
      failNarrative: string;
    }
  | {
      kind: "has_modeled_vendor";
      passNarrative: string;
      failNarrative: string;
    }
  | {
      kind: "backup_stress_or_weakness";
      weaknessKeys: readonly string[];
      passNarrative: string;
      failNarrative: string;
    }
  | {
      kind: "privileged_risk_or_weakness";
      weaknessKeys: readonly string[];
      passNarrative: string;
      failNarrative: string;
    };

export type ApplicabilitySpec = {
  mode: ApplicabilityMode;
  rules: readonly ApplicabilityRule[];
};

export type NodeRoleRef =
  | { role: "seeds" }
  | { role: "identity_system" }
  | { role: "erp_system" }
  | { role: "finance_system" }
  | { role: "customer_facing_system" }
  | { role: "data_platform" }
  | { role: "organization" }
  | { role: "privileged_access" }
  | { role: "workflow_slice"; count: number }
  | { role: "compliance_obligations_all" }
  | { role: "vendor_top_blast"; count: number };

export type ExplanationTemplateId = string;

export type NarrativeBlock =
  | { type: "text"; value: string }
  /** Resolves at compile time from the deterministic template registry — not generative text */
  | { type: "template_ref"; templateId: ExplanationTemplateId }
  | {
      type: "label_list";
      roles: readonly NodeRoleRef[];
      prefix?: string;
      suffix?: string;
      emptyFallback?: string;
    }
  | {
      type: "if_role_present";
      role: NodeRoleRef;
      whenPresent: readonly NarrativeBlock[];
      whenAbsent: readonly NarrativeBlock[];
    };

export type AffectedNodesSpec =
  | { type: "seeds" }
  | { type: "roles"; roles: readonly NodeRoleRef[] }
  | { type: "union"; parts: readonly AffectedNodesSpec[] }
  /** Identity system nodes if modeled, otherwise seeds only */
  | { type: "identity_or_seeds" }
  /** Privileged node if modeled, otherwise seeds only */
  | { type: "privileged_or_seeds" };

export type EscalationStageDefinition = {
  order: number;
  title: string;
  mechanism: EscalationMechanism;
  narrative: readonly NarrativeBlock[];
  affected: AffectedNodesSpec;
};

export type ResilienceModifierSpec = {
  id: string;
  /** Deterministic predicate id evaluated by the framework */
  when:
    | "weak_identity_posture"
    | "high_vendor_concentration"
    | "backup_fragility_high"
    | "privileged_access_high";
  stressFactor: number;
};

export type PropagationDepthNarrativeStyle = "conservative" | "standard" | "aggressive";

export type PropagationModelSpec = {
  /** Uses existing graph dependency propagation engine from seeds */
  profile: "graph_dependency_propagation";
  /** Human-readable — same engine for all built-ins today */
  summary: string;
  /**
   * Authoring metadata for UI and trace — the propagation engine may consume supported keys later
   * without scenario authors touching core hop logic.
   */
  engineHints?: {
    depthNarrativeStyle?: PropagationDepthNarrativeStyle;
    /** Optional deterministic label for catalog / playback */
    catalogLabel?: string;
  };
};

/**
 * Binds scenario intent to propagation explainability families — emphasis for playback and trace,
 * not a parallel physics engine.
 */
export type AmplificationRuleBinding = {
  id: string;
  family: PropagationRuleKind | "cross_layer_coupling" | "structural_generic";
  emphasis: "low" | "normal" | "high";
  /** Deterministic execution note appended to traces */
  executionNote: string;
};

export type BlastWeightingSpec = {
  useEngineDefault: true;
  /** Notes for explainability only */
  notes: readonly string[];
  /**
   * Bounded additive adjustment applied after the shared blast engine (planning / scenario stress only).
   * Keeps new scenarios tunable without editing propagation internals.
   */
  additiveBias?: number;
};

export type RecoveryPathwaySpec = {
  id: string;
  title: string;
  description: string;
  relatedRoles: readonly NodeRoleRef[];
};

/** Ordinal planning classes — not measured RTO/RPO guarantees */
export type RecoveryHorizonClass = "hours" | "day_to_days" | "week_plus" | "unspecified";
export type DataLossToleranceClass = "minimal" | "same_day" | "multi_day" | "unspecified";

export type RecoveryAssumptionSpec = {
  id: string;
  /** Links to `RecoveryPathwaySpec.id` values this assumption applies to */
  pathwayIds: readonly string[];
  rtoClass: RecoveryHorizonClass;
  rpoClass: DataLossToleranceClass;
  /** Deterministic author-written assumption line */
  narrative: string;
};

export type ScoringHookPhase = "compile" | "post_propagation";

export type ScoringHookKind =
  | "stress_times_seed_count"
  | "weakness_surface_score"
  | "blast_score"
  | "operational_strain_index"
  | "remediation_headroom";

export type ScoringHookSpec = {
  id: string;
  phase: ScoringHookPhase;
  kind: ScoringHookKind;
};

export type PlaybackCompatibilitySpec = {
  /** When a UI supports reordering, prefer this relative priority */
  phasePriority: readonly SimulationPlaybackPhaseId[];
  /** Deterministic subtitles keyed by playback phase */
  phaseCaptions?: Partial<Record<SimulationPlaybackPhaseId, string>>;
};

/** Materialized from `PlaybackCompatibilitySpec` at run time for UI layers */
export type ScenarioPlaybackAuthoringHints = {
  phasePriority: readonly SimulationPlaybackPhaseId[];
  phaseCaptions: Partial<Record<SimulationPlaybackPhaseId, string>>;
};

export type MitigationOpportunitySpec = {
  title: string;
  rationale: string;
  category: RemediationCategory;
  targetRoles: readonly NodeRoleRef[];
  priorityScore: number;
};

export type OriginPointSpec =
  | { kind: "user_seeds_weak_or_pool"; max: number }
  | { kind: "vendor_top_blast"; count: number }
  | { kind: "identity_erp_org_non_empty" }
  | { kind: "identity_erp_org_union_users"; }
  | { kind: "privileged_identity_org_fallback_users" }
  | { kind: "org_and_data_platform" };

export type OperationalScenarioDefinition = {
  schemaVersion: "1";
  id: ScenarioTemplateId;
  title: string;
  category: SimulationCategory;
  /** One-line operational intent — not a generated narrative */
  description: string;
  applicability: ApplicabilitySpec;
  /** What starts the disruption (resolved to graph seeds) */
  originPoints: readonly OriginPointSpec[];
  propagation: PropagationModelSpec;
  /** Declarative amplifiers to highlight — aligns with propagation explainability */
  amplificationRules?: readonly AmplificationRuleBinding[];
  escalationStages: readonly EscalationStageDefinition[];
  operationalStrainCategories: readonly OperationalStrainCategoryId[];
  resilienceModifiers: readonly ResilienceModifierSpec[];
  blastWeighting: BlastWeightingSpec;
  recoveryPathways: readonly RecoveryPathwaySpec[];
  /** Structured recovery planning assumptions */
  recoveryAssumptions?: readonly RecoveryAssumptionSpec[];
  mitigationOpportunities: readonly MitigationOpportunitySpec[];
  /** Deterministic scoring snapshots for dashboards — evaluated by the authoring hook registry */
  scoringHooks?: readonly ScoringHookSpec[];
  /** Hints for executive playback UIs — never required for core engine correctness */
  playbackCompatibility?: PlaybackCompatibilitySpec;
  leadership: {
    headline: string;
    closing: string;
  };
  impact: {
    base: Record<ImpactDimension, number>;
    /** Multiplier ≥ 1 applied after resilience modifiers */
    stressFactorBase: number;
  };
};

/** Explainable execution record — template-composed from definition + graph */
export type ScenarioExecutionTrace = {
  schemaVersion: "1";
  scenarioId: ScenarioTemplateId;
  triggerSummary: string;
  originExplained: readonly string[];
  propagationSummary: string;
  propagationAuthoringNotes?: readonly string[];
  amplificationAuthoring?: readonly AmplificationRuleBinding[];
  escalationConditionNotes: readonly string[];
  strainCategories: readonly OperationalStrainCategoryId[];
  resilienceApplied: readonly string[];
  blastWeightingNotes: readonly string[];
  blastPlanningBias?: number;
  recoveryPathwaySummaries: readonly string[];
  recoveryAssumptionLines?: readonly string[];
  mitigationThemes: readonly string[];
  scoringHookSnapshots?: readonly {
    hookId: string;
    kind: ScoringHookKind;
    value: number;
    rationale: string;
  }[];
  leadershipFraming: {
    headline: string;
    closing: string;
  };
};

export type CompiledScenarioPlan = {
  seeds: GraphNodeId[];
  escalation: EscalationStep[];
  impact: {
    base: Record<ImpactDimension, number>;
    stressFactor: number;
  };
  remediations: Array<{
    title: string;
    rationale: string;
    category: RemediationCategory;
    targetNodeIds: GraphNodeId[];
    priorityScore: number;
  }>;
  executive: {
    headline: string;
    closing: string;
  };
  trace: ScenarioExecutionTrace;
};
