/**
 * Remediation prioritization — modeled stabilization, structural leverage, and explainable ranking.
 */
export { buildRemediationPrioritizationBundle } from "@/services/remediation-prioritization/build-prioritization-bundle";
export { aggregateRemediationCandidates } from "@/services/remediation-prioritization/aggregate-candidates";
export {
  estimateModeledRemediationGains,
  classifyLeverage,
  leverageScoreFromGains,
} from "@/services/remediation-prioritization/estimate-modeled-gains";
export { mergeWeaknessSignalsAcrossRuns } from "@/services/remediation-prioritization/merge-weaknesses";
export { buildPrioritizationExplainLines } from "@/services/remediation-prioritization/explain-prioritization";

export type {
  RemediationPrioritizationBundle,
  RemediationPrioritizationEntry,
  RemediationLeverageClass,
  RemediationModeledGainEstimate,
} from "@/types/remediation-prioritization";
