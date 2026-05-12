import "server-only";

import type { OperationalBenchmarkingFramework, BenchmarkAssignment } from "@/types/operational-benchmarking";

export function buildBenchmarkAssignmentIndex(
  f: Omit<OperationalBenchmarkingFramework, "assignmentIndex">,
): BenchmarkAssignment[] {
  return [
    {
      metricKey: "organizational_risk_index",
      label: "Organizational risk index (portfolio)",
      value: f.internalResilienceBand.organizationalRiskIndex,
      bandOrTier: f.internalResilienceBand.band,
      rationale: f.internalResilienceBand.rationale,
      sources: f.internalResilienceBand.sources,
    },
    {
      metricKey: "modeled_posture_tier",
      label: "Modeled posture tier",
      value: f.modeledPostureTier.id,
      bandOrTier: f.modeledPostureTier.label,
      rationale: f.modeledPostureTier.rationale,
      sources: f.modeledPostureTier.sources,
    },
    {
      metricKey: "propagation_depth_graph",
      label: "Propagation depth (graph prep)",
      value: f.propagationDepth.maxDependencyHops,
      bandOrTier: f.propagationDepth.id,
      rationale: f.propagationDepth.rationale,
      sources: f.propagationDepth.sources,
    },
    {
      metricKey: "propagation_depth_scenarios",
      label: "Propagation depth (scenario suite aggregate)",
      value: f.scenarioDepthAggregate.meanMaxDepth ?? "n/a",
      bandOrTier: f.scenarioDepthAggregate.band,
      rationale: f.scenarioDepthAggregate.rationale,
      sources: f.scenarioDepthAggregate.sources,
    },
    {
      metricKey: "concentration_exposure",
      label: "Concentration exposure range",
      value: JSON.stringify(f.concentrationExposure.signals),
      bandOrTier: f.concentrationExposure.id,
      rationale: f.concentrationExposure.rationale,
      sources: f.concentrationExposure.sources,
    },
    {
      metricKey: "recovery_confidence",
      label: "Recovery confidence category",
      value: f.recoveryConfidence.rawScore,
      bandOrTier: f.recoveryConfidence.band,
      rationale: f.recoveryConfidence.rationale,
      sources: f.recoveryConfidence.sources,
    },
    {
      metricKey: "operational_maturity_grouping",
      label: "Operational maturity grouping",
      value: f.operationalMaturityGrouping.organizationalRiskIndex,
      bandOrTier: f.operationalMaturityGrouping.label,
      rationale: f.operationalMaturityGrouping.rationale,
      sources: f.operationalMaturityGrouping.sources,
    },
    {
      metricKey: "preparedness_distribution",
      label: "Preparedness distribution (sub-raw bins)",
      value: `${f.preparednessDistribution.counts.low_raw}/${f.preparednessDistribution.counts.mid_raw}/${f.preparednessDistribution.counts.high_raw}`,
      bandOrTier: "low/mid/high raw counts",
      rationale:
        "Counts how many of the ten Prepared Risk subcategories fall into each internal raw bin — see bin definitions on the payload.",
      sources: f.preparednessDistribution.sources,
    },
    {
      metricKey: "trend_vs_own_captures",
      label: "Trend vs own captures",
      value:
        f.trendPositioning.shareOfCapturesWherePriExceededCurrent === null
          ? "n/a"
          : `${f.trendPositioning.shareOfCapturesWherePriExceededCurrent}%`,
      bandOrTier: "self-history only",
      rationale: f.trendPositioning.interpretation[0] ?? "",
      sources: f.trendPositioning.sources,
    },
  ];
}
