import { createHash } from "crypto";

import { buildResilienceComparableSnapshot } from "@/services/comparative-resilience/build-snapshot";
import { composeOrganizationOperationalIntelligence } from "@/services/explainability/organization-intelligence";
import { buildExecutiveIntelligenceBriefing } from "@/services/executive-intelligence/build-executive-intelligence-briefing";

import type { Json } from "@/types/database";
import type {
  OrganizationMemoryDependencyDigest,
  OrganizationMemoryPayloadV1,
  OrganizationMemoryRemediationFingerprint,
  OrganizationMemorySimulationSummary,
  OrganizationMemoryTriggerKind,
} from "@/types/organizational-memory";
import type { OrganizationalRiskAnalysis } from "@/services/risk-engine/analyze-organization";
import type { RemediationCategory } from "@/types/simulation";
import type { SimulationRunResult } from "@/types/simulation";

function summarizeSimulation(run: SimulationRunResult): OrganizationMemorySimulationSummary {
  return {
    scenarioId: run.scenarioId,
    title: run.title,
    category: run.category,
    runAt: run.runAt,
    impact: { ...run.impact },
    blastScore: run.blastRadius.score,
    blastAffectedCount: run.blastRadius.affectedCount,
    strainIndex: Math.round(run.operationalPropagation.operationalStrainIndex * 100) / 100,
    propagationMaxDepth: run.operationalPropagation.maxDepth,
    propagationAffectedCount: run.operationalPropagation.affectedNodeIds.length,
    weaknessKeys: [...new Set(run.weaknesses.map((w) => w.key))].sort((a, b) => a.localeCompare(b)),
    topRemediations: run.remediations.slice(0, 5).map((r) => ({
      title: r.title,
      priorityScore: r.priorityScore,
      category: r.category,
    })),
    executiveSummary: run.executiveSummary,
  };
}

function buildRemediationFingerprint(
  runs: readonly SimulationRunResult[],
): OrganizationMemoryRemediationFingerprint {
  const map = new Map<string, { title: string; priorityScore: number; category: RemediationCategory }>();
  for (const run of runs) {
    for (const r of run.remediations) {
      const key = r.title.toLowerCase().trim();
      const prev = map.get(key);
      if (!prev || r.priorityScore > prev.priorityScore) {
        map.set(key, { title: r.title, priorityScore: r.priorityScore, category: r.category });
      }
    }
  }
  const items = [...map.values()]
    .sort((a, b) => b.priorityScore - a.priorityScore || a.title.localeCompare(b.title))
    .slice(0, 12);
  const hashInput = items.map((i) => `${i.title}:${i.priorityScore}:${i.category}`).join("|");
  const hash = createHash("sha256").update(hashInput).digest("hex").slice(0, 20);
  return { items, hash };
}

function dependencyDigestFromAnalysis(
  analysis: OrganizationalRiskAnalysis,
): OrganizationMemoryDependencyDigest {
  return {
    nodeCount: analysis.graph.nodes.length,
    edgeCount: analysis.graph.edges.length,
    dependencyHubCount: analysis.exposure.dependencyHubs.length,
    vendorNodes: analysis.exposure.vendorNodes,
    highVendorConcentration: analysis.exposure.highVendorConcentration,
  };
}

export type BuildMemoryPayloadInput = {
  memoryEntryId: string;
  organizationId: string;
  organizationName: string;
  triggerKind: OrganizationMemoryTriggerKind;
  label: string | null;
  capturedAt: string;
  analysis: OrganizationalRiskAnalysis;
  simulations: readonly SimulationRunResult[];
  operationalProfile: Json | null;
};

export function buildOrganizationMemoryPayloadV1(
  input: BuildMemoryPayloadInput,
): OrganizationMemoryPayloadV1 {
  const orgIntel = composeOrganizationOperationalIntelligence(input.analysis, input.simulations);
  const intel = buildExecutiveIntelligenceBriefing({
    organizationId: input.organizationId,
    organizationName: input.organizationName,
    analysis: input.analysis,
    simulations: input.simulations,
  });

  const subjectKind =
    input.triggerKind === "post_profiling" ? ("model_revision" as const) : ("time_period" as const);

  const resilienceSnapshot = buildResilienceComparableSnapshot({
    subject: {
      kind: subjectKind,
      id: input.memoryEntryId,
      label: input.label ?? "Organizational memory capture",
      capturedAt: input.capturedAt,
    },
    organizationId: input.organizationId,
    analysis: input.analysis,
    simulations: input.simulations,
  });

  return {
    schemaVersion: "1",
    memoryEntryId: input.memoryEntryId,
    triggerKind: input.triggerKind,
    resilienceSnapshot,
    simulationSummaries: input.simulations.map(summarizeSimulation),
    operationalProfile: input.operationalProfile,
    observations: orgIntel.observationEngine,
    executiveDigest: {
      headline: intel.executiveSummary.headline,
      supportingLines: [...intel.executiveSummary.supportingLines].slice(0, 6),
      preparedRiskIndex: intel.preparedRiskIndex,
    },
    remediationFingerprint: buildRemediationFingerprint(input.simulations),
    dependencyDigest: dependencyDigestFromAnalysis(input.analysis),
  };
}
