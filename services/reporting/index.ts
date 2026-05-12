/**
 * Executive intelligence — deterministic narratives, briefing composition, exports.
 */
export {
  buildRemediationPrioritizationBundle,
} from "@/services/remediation-prioritization/build-prioritization-bundle";
export type {
  RemediationPrioritizationBundle,
  RemediationPrioritizationEntry,
} from "@/types/remediation-prioritization";
export {
  composeExecutiveBriefing,
  type ComposeExecutiveBriefingInput,
} from "@/services/reporting/executive-briefing";
export {
  buildExecutiveIntelligenceBriefing,
  executiveBriefingFromIntelligence,
} from "@/services/executive-intelligence";
export type { BuildExecutiveIntelligenceInput } from "@/services/executive-intelligence";
export type {
  ExecutiveCitedLine,
  ExecutiveIntelligenceBriefing,
  ExecutivePriorityRecommendation,
} from "@/types/executive-intelligence";
export { explainOperationalImpacts, formatImpactBand } from "@/services/reporting/impact-language";
export { composeRemediationNarratives } from "@/services/reporting/remediation-narrative";
export { buildExecutiveMarkdownReport } from "@/services/reporting/report-markdown";
export { buildBoardroomReport, buildBoardroomBriefingPayload, buildBoardroomMarkdownReport } from "@/services/boardroom-reporting";
export { composeSimulationNarrative } from "@/services/reporting/simulation-narrative";
export {
  composeOrganizationOperationalIntelligence,
  composeSimulationOperationalIntelligence,
  explainPreparedRiskIndex,
  explainPropagationFromResult,
} from "@/services/explainability";
export {
  buildGovernanceReviewPackage,
  buildGovernanceReviewMarkdown,
} from "@/services/governance-traceability";
