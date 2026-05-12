/**
 * Explainability layer — template-composed operational intelligence from deterministic engines.
 */
export { explainDependencyAmplifications } from "@/services/explainability/dependency-amplification";
export {
  buildEdgeInfluenceRows,
  buildScoreExplanationBlocks,
  partitionObservationsForExplainability,
} from "@/services/explainability/build-simulation-explainability-surface";
export { explainPropagationFromResult } from "@/services/explainability/propagation-rationale";
export { explainPreparedRiskIndex } from "@/services/explainability/preparedness-scoring";
export {
  explainPropagationResilience,
  explainRecoveryPostureLine,
} from "@/services/explainability/resilience-interpretation";
export { composeStructuralReasoningBrief } from "@/services/explainability/structural-reasoning";
export { composeSimulationOperationalIntelligence } from "@/services/explainability/simulation-intelligence";
export { composeOrganizationOperationalIntelligence } from "@/services/explainability/organization-intelligence";
export { buildOperationalObservationBundle } from "@/services/operational-observations";
export { normalizeOperationalText, uniqueStrings } from "@/services/explainability/text";
