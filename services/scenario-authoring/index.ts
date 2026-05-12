/**
 * SentinelView scenario authoring — structured operational resilience scenarios
 * composed from reusable fragments, validated before execution, and traced for explainability.
 *
 * This layer is intentionally not generative and not red-team oriented: it packages
 * deterministic templates, hooks, and playback hints around the existing simulation engine.
 */
export { expandNarrativeBlocks, listExplanationTemplateIds } from "@/services/scenario-authoring/explanation-templates";
export {
  composeScenarioDefinition,
  type ScenarioDefinitionFragment,
} from "@/services/scenario-authoring/compose-scenario-definition";
export { validateOperationalScenarioDefinition } from "@/services/scenario-authoring/validate-scenario-definition";
export { evaluateScoringHooks, type ScoringPlanSlice } from "@/services/scenario-authoring/scoring-hooks";
export { buildPlaybackAuthoringHints } from "@/services/scenario-authoring/build-playback-authoring-hints";
export {
  fragmentDefaultBlastWeighting,
  fragmentStandardGraphPropagation,
} from "@/services/scenario-authoring/fragments";
