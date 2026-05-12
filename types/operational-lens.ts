import type { ScenarioTemplateId } from "@/types/simulation";

/** Serializable per-scenario slice for cross-module sync (capped lists). */
export type ScenarioLensEntry = {
  scenarioId: ScenarioTemplateId;
  propagationNodeIds: readonly string[];
  chainNodeIds: readonly string[];
  weaknessKeys: readonly string[];
  weaknessTitles: readonly string[];
  operationalStrainIndex: number;
  /** Short deterministic lines for panels */
  contextLines: readonly string[];
  /** Top operational layers by modeled strain for this scenario */
  layerContextLines: readonly string[];
};
