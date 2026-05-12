import "server-only";

import { buildOperationalBenchmarkingFramework } from "@/services/operational-benchmarking";
import { composeExecutiveBriefing } from "@/services/reporting/executive-briefing";
import { composeSimulationNarrative } from "@/services/reporting/simulation-narrative";
import { buildRemediationPrioritizationBundle } from "@/services/remediation-prioritization/build-prioritization-bundle";
import { buildResilienceJourneyFramework } from "@/services/resilience-journey";
import { analyzeOrganizationalRisk } from "@/services/risk-engine/analyze-organization";
import { buildOperationalRiskVizPayload } from "@/services/risk-viz/build-operational-viz-payload";
import { runAllScenarioSimulationsWithAnalysis } from "@/services/simulation-engine/run-simulation";

import type { BoardroomBriefingPayload, BoardroomStabilizationPriority } from "@/types/boardroom-reporting";

export async function buildBoardroomBriefingPayload(input: {
  organizationId: string;
  organizationName: string;
}): Promise<BoardroomBriefingPayload | null> {
  const analysis = await analyzeOrganizationalRisk(input.organizationId);
  if (!analysis) return null;

  let bundle: ReturnType<typeof runAllScenarioSimulationsWithAnalysis>;
  try {
    bundle = runAllScenarioSimulationsWithAnalysis(analysis);
  } catch {
    return null;
  }

  const briefing = composeExecutiveBriefing({
    organizationId: input.organizationId,
    organizationName: input.organizationName,
    analysis,
    simulations: bundle.results,
  });

  const prioritization = buildRemediationPrioritizationBundle({
    organizationId: input.organizationId,
    analysis,
    simulationRuns: bundle.results,
  });

  const [journey, benchmarking] = await Promise.all([
    buildResilienceJourneyFramework(input.organizationId),
    buildOperationalBenchmarkingFramework(input.organizationId),
  ]);

  const viz = buildOperationalRiskVizPayload(analysis);

  const pri = analysis.scores.organizationalRiskIndex;
  const topSubs = [...analysis.scores.preparedRiskIndex.subcategories]
    .sort((a, b) => b.weightedContribution - a.weightedContribution)
    .slice(0, 3);

  const postureSnapshot: string[] = [
    `Prepared portfolio read: organizational risk index ${pri}/100 (weights v${analysis.scores.preparedRiskIndex.weightsVersion}). Higher values indicate greater modeled operational exposure in this graph revision.`,
    briefing.postureSummary,
    `Priority themes for this review: ${briefing.priorityThemes.slice(0, 4).join(" · ")}`,
  ];

  const structuralConcentration: string[] = [
    `Vendor nodes modeled: ${analysis.exposure.vendorNodes}. High vendor concentration flag: ${analysis.exposure.highVendorConcentration ? "present" : "not present"}. Dependency hubs flagged: ${analysis.exposure.dependencyHubs.length}. Privileged access risk class: ${analysis.exposure.privilegedAccessRisk}.`,
    `Largest weighted contributors today: ${topSubs.map((s) => `${s.label} (${s.weightedContribution.toFixed(1)} pts)`).join("; ")}.`,
  ];

  const resilienceTrajectory: string[] = benchmarking
    ? benchmarking.trendPositioning.shareOfCapturesWherePriExceededCurrent === null
      ? [...benchmarking.trendPositioning.interpretation]
      : [
          ...benchmarking.trendPositioning.interpretation.slice(0, 3),
          `Internal banding (rubric): portfolio reads ${benchmarking.internalResilienceBand.band} with posture tier “${benchmarking.modeledPostureTier.label}”.`,
        ]
    : [
        "Organizational benchmarking snapshot was unavailable for this run — trajectory and banding lines are omitted rather than inferred.",
      ];

  const sortedRuns = [...bundle.results].sort(
    (a, b) => b.blastRadius.score - a.blastRadius.score || a.title.localeCompare(b.title),
  );
  const meanBlast =
    bundle.results.length === 0
      ? null
      : Math.round(
          bundle.results.reduce((a, r) => a + r.blastRadius.score, 0) / bundle.results.length,
        );
  const meanStrain =
    bundle.results.length === 0
      ? null
      : Math.round(
          (bundle.results.reduce(
            (a, r) => a + r.operationalPropagation.operationalStrainIndex,
            0,
          ) /
            bundle.results.length) *
            10,
        ) / 10;

  const modeledDisruptionExposure: string[] = [
    meanBlast !== null
      ? `Across ${bundle.results.length} deterministic scenario runs, mean modeled blast radius is ${meanBlast}/100 with mean operational strain ${meanStrain}/5 — aggregate indicators only, not incident forecasts.`
      : "Scenario suite did not return runs — disruption exposure aggregate is omitted.",
  ];
  for (const run of sortedRuns.slice(0, 5)) {
    const n = composeSimulationNarrative(run);
    modeledDisruptionExposure.push(`${run.title} — ${n.headline}`);
  }

  const stabilizationPriorities: BoardroomStabilizationPriority[] = prioritization.entries
    .slice(0, 8)
    .map((e) => ({
      rank: e.rank,
      title: e.title,
      line:
        e.explainability.lines[0] ??
        e.rationale ??
        "Ranked from deterministic portfolio signals and contributing scenarios.",
    }));

  const recSub = analysis.scores.preparedRiskIndex.subcategories.find(
    (s) => s.id === "recovery_confidence",
  )!;
  const recoveryConfidence: string[] = benchmarking
    ? [benchmarking.recoveryConfidence.rationale, `Recovery confidence gap raw: ${recSub.rawScore}/100.`]
    : [
        `Recovery confidence gap (prepared dimension) raw ${recSub.rawScore}/100 with weighted contribution ${recSub.weightedContribution.toFixed(1)} — sequencing should pair restore evidence with topology work when this dimension leads.`,
      ];

  const propagationOverview = viz.propagationStages.map((s) => ({
    title: s.title,
    depth: s.depth,
    nodeCount: s.nodeCount,
    fragilityHint: s.fragilityHint,
  }));

  const resilienceJourneySummary: string[] = journey
    ? [
        `Active journey phase: ${journey.progressionStages[journey.activeStageIndex]?.title ?? "—"} (modeled advance across internal phases: ${journey.overallJourneyAdvancePercent}%).`,
        journey.methodologyNote,
      ]
    : ["Resilience journey framing was unavailable — section omitted."];

  const remediationPrioritizationLines: string[] = [
    prioritization.methodologyNote,
    `Portfolio narrative: ${prioritization.portfolioNarrative}`,
  ];
  for (const e of prioritization.entries.slice(0, 6)) {
    remediationPrioritizationLines.push(
      `${e.rank}. ${e.title} (${e.leverageClass}) — composite ${e.compositeScore}; ${e.rationale}`,
    );
  }

  const strategicRecommendations: string[] = [
    ...briefing.suggestedMoves.slice(0, 5),
    briefing.resilienceNote,
  ];

  return {
    schemaVersion: "1",
    generatedAt: new Date().toISOString(),
    organizationId: input.organizationId,
    organizationName: input.organizationName,
    postureSnapshot,
    structuralConcentration,
    resilienceTrajectory,
    modeledDisruptionExposure,
    stabilizationPriorities,
    recoveryConfidence,
    propagationOverview,
    resilienceJourneySummary,
    remediationPrioritizationLines,
    strategicRecommendations,
  };
}
