import "server-only";

import { buildConcentrationJourney } from "@/services/resilience-journey/build-concentration-journey";
import { composeStrategicResilienceNarratives } from "@/services/resilience-journey/compose-strategic-narratives";
import { buildMaturityProgressionStages } from "@/services/resilience-journey/build-progression-stages";
import { buildOperationalImprovementPathways } from "@/services/resilience-journey/build-improvement-pathways";
import { buildOperationalMaturityMap } from "@/services/resilience-journey/build-operational-maturity-map";
import { buildRecoveryConfidenceProgression } from "@/services/resilience-journey/build-recovery-progression";
import { buildResilienceMilestones } from "@/services/resilience-journey/build-milestones";
import { buildResilienceTrendInterpretation } from "@/services/resilience-journey/build-trend-interpretation";
import { buildStabilizationPathways } from "@/services/resilience-journey/build-stabilization-pathways";
import { analyzeOrganizationalRisk } from "@/services/risk-engine/analyze-organization";
import { listOrganizationMemoryEntries } from "@/services/organizational-memory/list-memory-entries";
import { buildRemediationPrioritizationBundle } from "@/services/remediation-prioritization/build-prioritization-bundle";
import { runAllScenarioSimulations } from "@/services/simulation-engine/run-simulation";

import type { ResilienceJourneyFramework } from "@/types/resilience-journey";

export async function buildResilienceJourneyFramework(
  organizationId: string,
): Promise<ResilienceJourneyFramework | null> {
  const analysis = await analyzeOrganizationalRisk(organizationId);
  if (!analysis) return null;

  let simulations: Awaited<ReturnType<typeof runAllScenarioSimulations>>;
  try {
    simulations = await runAllScenarioSimulations(organizationId);
  } catch {
    return null;
  }

  const memory = await listOrganizationMemoryEntries(organizationId, {
    limit: 24,
    ascending: false,
  });

  const { stages, activeStageIndex } = buildMaturityProgressionStages(analysis, memory);
  const milestones = buildResilienceMilestones(analysis, simulations.results);
  const stabilizationPathways = buildStabilizationPathways(analysis);
  const operationalMaturityMap = buildOperationalMaturityMap(analysis, simulations.results);
  const concentrationJourney = buildConcentrationJourney(analysis);
  const recoveryConfidence = buildRecoveryConfidenceProgression(analysis);
  const trend = buildResilienceTrendInterpretation(memory);

  const prioritization = buildRemediationPrioritizationBundle({
    organizationId,
    analysis,
    simulationRuns: simulations.results,
  });
  const improvementPathways = buildOperationalImprovementPathways(prioritization);

  const strategicNarratives = composeStrategicResilienceNarratives({
    analysis,
    activeStage: stages[activeStageIndex]!,
    stages,
    trend,
  });

  const overallJourneyAdvancePercent = Math.round(
    stages.reduce((a, s) => a + s.completionPercent, 0) / stages.length,
  );

  return {
    schemaVersion: "1",
    generatedAt: new Date().toISOString(),
    organizationId,
    activeStageIndex,
    progressionStages: stages,
    milestones,
    stabilizationPathways,
    operationalMaturityMap,
    concentrationJourney,
    recoveryConfidence,
    trend,
    improvementPathways,
    strategicNarratives,
    overallJourneyAdvancePercent,
    methodologyNote:
      "Journey stages, milestones, and pathways are rubric-driven from Prepared Risk Index sub-scores, exposure flags, propagation prep, scenario aggregates, and organizational memory pairwise trends. Language is operational — not a synthetic maturity score or AI assessment.",
  };
}
