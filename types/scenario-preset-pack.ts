import type { OperationalObservationCategory } from "@/types/operational-observations";
import type { ScenarioTemplateId } from "@/types/simulation";

/**
 * Curated operational disruption presets for demos and onboarding.
 * Each pack maps to deterministic engine templates — no generative scenario text.
 */
export const SCENARIO_PRESET_PACK_IDS = [
  "identity-disruption",
  "vendor-concentration",
  "ransomware-recovery-strain",
  "privileged-access-concentration",
  "cloud-dependency-disruption",
  "operational-coordination-overload",
  "backup-recovery-uncertainty",
  "communication-workflow-disruption",
] as const;

export type ScenarioPresetPackId = (typeof SCENARIO_PRESET_PACK_IDS)[number];

export function isScenarioPresetPackId(value: string): value is ScenarioPresetPackId {
  return (SCENARIO_PRESET_PACK_IDS as readonly string[]).includes(value);
}

export type ScenarioPresetDependencyStructure = {
  /** Stable key for UI lists */
  id: string;
  label: string;
  /** Plain-language structure the demo graph should reflect */
  description: string;
  /** Deterministic hints aligned with organizational graph modeling */
  graphModelingHints: readonly string[];
};

/** Shape matches `OperationalObservation` for reuse in UI and exports */
export type ScenarioPresetOperationalObservation = {
  id: string;
  category: OperationalObservationCategory;
  statement: string;
  sources: readonly string[];
  priority: number;
};

export type ScenarioPresetPack = {
  schemaVersion: "1";
  id: ScenarioPresetPackId;
  title: string;
  /** Single executive line */
  intentLine: string;
  /** Short paragraph for onboarding tiles */
  onboardingSummary: string;
  organizationProfileAssumptions: readonly string[];
  dependencyStructures: readonly ScenarioPresetDependencyStructure[];
  /** Operating conditions during the disruption window */
  operationalContext: string;
  resiliencePostureAssumptions: readonly string[];
  /** What the propagation engine should surface when the graph matches the pack */
  propagationExpectations: readonly string[];
  operationalObservations: readonly ScenarioPresetOperationalObservation[];
  primaryScenarioTemplateId: ScenarioTemplateId;
  companionScenarioTemplateIds: readonly ScenarioTemplateId[];
  /** Minimum modeling steps so templates stay applicable and playback stays coherent */
  graphReadinessChecklist: readonly string[];
};
