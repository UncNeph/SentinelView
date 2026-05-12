/**
 * Comparative resilience — portable snapshots and deterministic deltas
 * for time periods, revisions, business slices, and simulation run sets.
 */
export { buildResilienceComparableSnapshot } from "@/services/comparative-resilience/build-snapshot";
export type { BuildResilienceSnapshotInput } from "@/services/comparative-resilience/build-snapshot";
export { compareResilienceSnapshots } from "@/services/comparative-resilience/compare-snapshots";
export { buildMetricDelta } from "@/services/comparative-resilience/metric-delta";
export {
  validateResilienceComparableSnapshot,
  type SnapshotValidationIssue,
} from "@/services/comparative-resilience/validate-snapshot";
export { buildExecutiveChangeSummaries } from "@/services/comparative-resilience/executive-change-summaries";

export type {
  ResilienceComparableSnapshot,
  ResilienceComparisonResult,
  ResilienceComparisonSubject,
  ResilienceComparisonSubjectKind,
  ScenarioComparisonViewRow,
} from "@/types/comparative-resilience";
