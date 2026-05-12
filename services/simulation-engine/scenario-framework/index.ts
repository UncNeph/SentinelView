export { evaluateApplicability } from "@/services/simulation-engine/scenario-framework/applicability";
export { compileOperationalScenario, tryCompileOperationalScenario } from "@/services/simulation-engine/scenario-framework/compile-scenario-definition";
export {
  labelsForIds,
  resolveAffected,
  resolveNodeRole,
  resolveRoles,
} from "@/services/simulation-engine/scenario-framework/context-roles";
export { composeNarrative } from "@/services/simulation-engine/scenario-framework/narrative";
export { resolveAllOrigins, resolveOriginPoint } from "@/services/simulation-engine/scenario-framework/origins";
export {
  SCENARIO_DEFINITION_MAP,
  SCENARIO_DEFINITIONS,
} from "@/services/simulation-engine/scenario-framework/scenario-definitions";

/** Scenario authoring (composition, validation, templates, hooks) — import for UI/catalog layers */
export * from "@/services/scenario-authoring";
