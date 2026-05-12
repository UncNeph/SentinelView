/**
 * Organizational memory — versioned immutable captures for longitudinal resilience story.
 */

import type { Json } from "@/types/database";
import type { OperationalObservationBundle } from "@/types/operational-observations";
import type { ResilienceComparableSnapshot } from "@/types/comparative-resilience";
import type { ImpactDimension, RemediationCategory, ScenarioTemplateId, SimulationCategory } from "@/types/simulation";

export type OrganizationMemoryTriggerKind =
  | "manual"
  | "scheduled"
  | "post_simulation"
  | "post_profiling"
  | "api"
  | "system";

/** Lightweight simulation slice for storage (no long narratives, capped node lists) */
export type OrganizationMemorySimulationSummary = {
  scenarioId: ScenarioTemplateId;
  title: string;
  category: SimulationCategory;
  runAt: string;
  impact: Record<ImpactDimension, number>;
  blastScore: number;
  blastAffectedCount: number;
  strainIndex: number;
  propagationMaxDepth: number;
  propagationAffectedCount: number;
  weaknessKeys: readonly string[];
  topRemediations: readonly { title: string; priorityScore: number; category: RemediationCategory }[];
  executiveSummary: string;
};

export type OrganizationMemoryRemediationFingerprint = {
  items: readonly { title: string; priorityScore: number; category: RemediationCategory }[];
  hash: string;
};

export type OrganizationMemoryDependencyDigest = {
  nodeCount: number;
  edgeCount: number;
  dependencyHubCount: number;
  vendorNodes: number;
  highVendorConcentration: boolean;
};

export type OrganizationMemoryExecutiveDigest = {
  headline: string;
  supportingLines: readonly string[];
  preparedRiskIndex: number;
};

/**
 * Immutable payload stored in `organization_memory_entries.payload` (schema v1).
 */
export type OrganizationMemoryPayloadV1 = {
  schemaVersion: "1";
  memoryEntryId: string;
  triggerKind: OrganizationMemoryTriggerKind;
  /** Portable compare snapshot — same contract as comparative resilience API */
  resilienceSnapshot: ResilienceComparableSnapshot;
  simulationSummaries: readonly OrganizationMemorySimulationSummary[];
  /** Profiling JSON as stored in `organization_operational_profiles` (nullable if absent) */
  operationalProfile: Json | null;
  observations: OperationalObservationBundle;
  executiveDigest: OrganizationMemoryExecutiveDigest;
  remediationFingerprint: OrganizationMemoryRemediationFingerprint;
  dependencyDigest: OrganizationMemoryDependencyDigest;
};

export type OrganizationMemoryEntryRow = {
  id: string;
  organization_id: string;
  captured_at: string;
  trigger_kind: OrganizationMemoryTriggerKind;
  label: string | null;
  schema_version: string;
  payload: OrganizationMemoryPayloadV1;
  created_at: string;
};

export type OrganizationMemoryTimelineEventKind =
  | "index_shift"
  | "concentration_shift"
  | "simulation_mean_blast_shift"
  | "strain_shift"
  | "recovery_confidence_shift"
  | "privilege_bucket_change"
  | "graph_shape_change"
  | "remediation_fingerprint_change";

export type OrganizationMemoryTimelineEvent = {
  id: string;
  kind: OrganizationMemoryTimelineEventKind;
  text: string;
  sources: readonly string[];
  fromEntryId: string;
  toEntryId: string;
};

export type OrganizationMemoryTimelineSegment = {
  fromCapturedAt: string;
  toCapturedAt: string;
  fromEntryId: string;
  toEntryId: string;
  events: readonly OrganizationMemoryTimelineEvent[];
};

export type OrganizationMemoryDriftSignal = {
  id: string;
  severity: "notice" | "material";
  text: string;
  sources: readonly string[];
};

export type OrganizationMemoryTrendSummary = {
  windowEntries: number;
  /** Monotonic improvement on organizational risk index (lower is better) */
  indexImprovedCount: number;
  indexRegressedCount: number;
  indexFlatCount: number;
  meanBlastImprovedCount: number;
  executiveLines: readonly string[];
  sources: readonly string[];
};
