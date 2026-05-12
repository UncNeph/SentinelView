import "server-only";

import { analyzeOrganizationalRisk } from "@/services/risk-engine/analyze-organization";
import { buildDeterministicExecutionTrace } from "@/services/governance-traceability/build-execution-trace";
import { buildHistoricalReferencesFromMemory, buildAuditHistoryFromMemory } from "@/services/governance-traceability/build-memory-governance";
import { buildOperationalObservationSources } from "@/services/governance-traceability/build-observation-sources";
import { buildPropagationReasoningLogForRun } from "@/services/governance-traceability/build-propagation-reasoning-log";
import { buildRemediationRationaleRows } from "@/services/governance-traceability/build-remediation-rationale";
import { buildScoringTraceabilityLedger } from "@/services/governance-traceability/build-scoring-trace";
import { buildSimulationProvenanceRecords } from "@/services/governance-traceability/build-simulation-provenance";
import { buildGraphProvenanceFingerprint } from "@/services/governance-traceability/graph-fingerprint";
import { listOrganizationMemoryEntries } from "@/services/organizational-memory/list-memory-entries";
import { buildRemediationPrioritizationBundle } from "@/services/remediation-prioritization/build-prioritization-bundle";
import { runAllScenarioSimulations } from "@/services/simulation-engine/run-simulation";

import type { GovernanceReviewPackage } from "@/types/governance-traceability";

export async function buildGovernanceReviewPackage(
  organizationId: string,
): Promise<GovernanceReviewPackage | null> {
  const analysis = await analyzeOrganizationalRisk(organizationId);
  if (!analysis) return null;

  let bundle: Awaited<ReturnType<typeof runAllScenarioSimulations>>;
  try {
    bundle = await runAllScenarioSimulations(organizationId);
  } catch {
    return null;
  }

  const graphFingerprint = buildGraphProvenanceFingerprint(analysis.graph);
  const scoring = buildScoringTraceabilityLedger(analysis);
  const observationSources = buildOperationalObservationSources(analysis.scores.preparedRiskIndex);

  const prioritization = buildRemediationPrioritizationBundle({
    organizationId,
    analysis,
    simulationRuns: bundle.results,
  });

  const remediationRationale = buildRemediationRationaleRows(prioritization);

  const memoryRows = await listOrganizationMemoryEntries(organizationId, {
    limit: 40,
    ascending: false,
  });
  const historicalReferences = buildHistoricalReferencesFromMemory(memoryRows);
  const auditHistory = buildAuditHistoryFromMemory(memoryRows);

  const simulationProvenance = buildSimulationProvenanceRecords(
    bundle.results,
    graphFingerprint.hash16,
  );
  const propagationLogs = bundle.results.map(buildPropagationReasoningLogForRun);
  const executionTraces = bundle.results.map(buildDeterministicExecutionTrace);

  const generatedAt = new Date().toISOString();

  return {
    schemaVersion: "1",
    generatedAt,
    organizationId,
    explainability: {
      schemaVersion: "1",
      deterministicExecution: true,
      calculationSurfaces: [
        "prepared_risk_index",
        "organizational_node_heat",
        "propagation_prep",
        "operational_propagation",
        "scenario_framework",
        "simulation_templates",
        "remediation_ranking",
        "remediation_prioritization_bundle",
        "organizational_memory",
      ],
      nonClaims: [
        "Figures are model-relative indicators from the SentinelView graph and templates, not measured incident outcomes.",
        "No machine-generated free-text reasoning: narratives are composed from registered templates and engine summaries.",
        "This package is not a SIEM or security event audit log.",
      ],
    },
    engineIdentity: {
      preparedRiskWeightsVersion: analysis.scores.preparedRiskIndex.weightsVersion,
      organizationalScoringPrepVersion: analysis.scores.weightsVersion,
      simulationResultSchemaVersion: "1",
      operationalPropagationSchemaVersion: "1",
    },
    graphFingerprint,
    scoring,
    simulationProvenance,
    propagationLogs,
    observationSources,
    remediationRationale,
    executionTraces,
    historicalReferences,
    auditHistory,
    remediationPortfolioNote: prioritization.portfolioNarrative,
    remediationMethodologyNote: prioritization.methodologyNote,
  };
}
