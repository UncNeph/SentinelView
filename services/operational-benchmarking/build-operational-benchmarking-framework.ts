import "server-only";

import { assignModeledPostureTier } from "@/services/operational-benchmarking/assign-posture-tier";
import { assignConcentrationExposureRange } from "@/services/operational-benchmarking/assign-concentration-range";
import { assignOperationalMaturityGrouping } from "@/services/operational-benchmarking/assign-maturity-grouping";
import { assignRecoveryConfidenceCategory } from "@/services/operational-benchmarking/assign-recovery-category";
import { buildBenchmarkAssignmentIndex } from "@/services/operational-benchmarking/build-assignment-index";
import { buildPreparednessDistributionModel } from "@/services/operational-benchmarking/preparedness-distribution";
import {
  buildPropagationDepthBand,
  buildScenarioDepthAggregate,
} from "@/services/operational-benchmarking/propagation-benchmarks";
import {
  PRI_ACUTE_MIN,
  PRI_ELEVATED_MIN,
  PRI_MODERATE_MIN,
  priBandLabel,
  RUBRIC_VERSION,
} from "@/services/operational-benchmarking/rubric";
import { buildResilienceTrendPositioning } from "@/services/operational-benchmarking/trend-positioning";
import { analyzeOrganizationalRisk } from "@/services/risk-engine/analyze-organization";
import { listOrganizationMemoryEntries } from "@/services/organizational-memory/list-memory-entries";
import { runAllScenarioSimulationsWithAnalysis } from "@/services/simulation-engine/run-simulation";

import type {
  OperationalBenchmarkingFramework,
} from "@/types/operational-benchmarking";

function priBandRationale(band: ReturnType<typeof priBandLabel>, pri: number): string {
  switch (band) {
    case "acute":
      return `Portfolio index ${pri} meets or exceeds the internal acute threshold (${PRI_ACUTE_MIN}) — treat as a leadership-visible exposure band in this model revision.`;
    case "elevated":
      return `Portfolio index ${pri} sits in the elevated band (${PRI_ELEVATED_MIN}–${PRI_ACUTE_MIN - 1}) — sequencing across concentration and recovery is material.`;
    case "moderate":
      return `Portfolio index ${pri} sits in the moderate band (${PRI_MODERATE_MIN}–${PRI_ELEVATED_MIN - 1}) — posture is not acute but not fully controlled under the rubric.`;
    default:
      return `Portfolio index ${pri} is below ${PRI_MODERATE_MIN} in the internal rubric — reads as controlled for this slice while the graph remains current.`;
  }
}

export async function buildOperationalBenchmarkingFramework(
  organizationId: string,
): Promise<OperationalBenchmarkingFramework | null> {
  const analysis = await analyzeOrganizationalRisk(organizationId);
  if (!analysis) return null;

  let suite: ReturnType<typeof runAllScenarioSimulationsWithAnalysis>;
  try {
    suite = runAllScenarioSimulationsWithAnalysis(analysis);
  } catch {
    return null;
  }

  const memoryAsc = await listOrganizationMemoryEntries(organizationId, {
    limit: 80,
    ascending: true,
  });

  const pri = analysis.scores.organizationalRiskIndex;
  const band = priBandLabel(pri);

  const methodology = [
    `SentinelView operational benchmarking uses only ${RUBRIC_VERSION} thresholds and this organization's own organizational memory captures.`,
    `Portfolio bands: acute ≥${PRI_ACUTE_MIN}, elevated ≥${PRI_ELEVATED_MIN}, moderate ≥${PRI_MODERATE_MIN}, controlled <${PRI_MODERATE_MIN} on the 0–100 organizational risk index.`,
    "Propagation depth bands use graph prep maxDependencyHops and an independent aggregate on scenario max-depth means with the same tight/moderate/extended cut lines.",
    "Concentration exposure ranges combine Prepared Risk dependency and vendor sub-scores with exposure flags — all from your graph slice.",
    "Preparedness distribution bins split each subcategory raw score into low/mid/high internal bins for a ten-dimension histogram view.",
    "Trend positioning compares current PRI only to stored memory captures — never to external peers.",
  ] as const;

  const nonClaims = [
    "No industry averages, sector peers, or anonymized benchmarks are referenced.",
    "Benchmarks are not predictions of incident likelihood or financial loss.",
    "Assignments are rubric- and model-relative; they do not certify compliance with any external standard.",
  ] as const;

  const internalResilienceBand = {
    band,
    organizationalRiskIndex: pri,
    rationale: priBandRationale(band, pri),
    thresholdReference: `${RUBRIC_VERSION}: acute≥${PRI_ACUTE_MIN}, elevated≥${PRI_ELEVATED_MIN}, moderate≥${PRI_MODERATE_MIN}`,
    sources: ["benchmark:internal_resilience_band", "prepared_risk_index:overall"],
  };

  const modeledPostureTier = assignModeledPostureTier(analysis);
  const propagationDepth = buildPropagationDepthBand(analysis);
  const scenarioDepthAggregate = buildScenarioDepthAggregate(suite.results);
  const concentrationExposure = assignConcentrationExposureRange(analysis);
  const recoveryConfidence = assignRecoveryConfidenceCategory(analysis);
  const operationalMaturityGrouping = assignOperationalMaturityGrouping(analysis);
  const preparednessDistribution = buildPreparednessDistributionModel(analysis);
  const trendPositioning = buildResilienceTrendPositioning(pri, memoryAsc);

  const generatedAt = new Date().toISOString();
  const core: Omit<OperationalBenchmarkingFramework, "assignmentIndex"> = {
    schemaVersion: "1" as const,
    generatedAt,
    organizationId,
    methodology: [...methodology],
    nonClaims: [...nonClaims],
    internalResilienceBand,
    modeledPostureTier,
    propagationDepth,
    scenarioDepthAggregate,
    concentrationExposure,
    recoveryConfidence,
    operationalMaturityGrouping,
    preparednessDistribution,
    trendPositioning,
  };

  return {
    ...core,
    assignmentIndex: buildBenchmarkAssignmentIndex(core),
  };
}
