/**
 * Deterministic scenario simulations — structured templates, escalation, impact, remediation.
 * Narratives are assembled from engine outputs; wording stays reviewable and reproducible.
 */
export { buildSimulationContext } from "@/services/simulation-engine/context";
export { identifyWeaknesses, weaknessesMatching } from "@/services/simulation-engine/weaknesses";
export { buildCascadingImpactSummary, computeCascadingImpact } from "@/services/simulation-engine/cascading-impact";
export { estimateBlastRadius } from "@/services/simulation-engine/blast-radius";
export {
  computeOperationalPropagation,
  baseEdgeTransfer,
  transferOperationalStrain,
  initialSeedStrain,
} from "@/services/simulation-engine/operational-propagation";
export { composeOperationalImpact } from "@/services/simulation-engine/operational-impact";
export { rankRemediations } from "@/services/simulation-engine/remediation-priority";
export {
  runScenarioSimulation,
  runScenarioDefinitionSimulation,
  runAllScenarioSimulations,
  runAllScenarioSimulationsWithAnalysis,
  type SimulationSuiteBundle,
} from "@/services/simulation-engine/run-simulation";
export {
  SCENARIO_TEMPLATES,
  SCENARIO_TEMPLATE_MAP,
  getScenarioTemplate,
} from "@/services/simulation-engine/templates/scenario-templates";
