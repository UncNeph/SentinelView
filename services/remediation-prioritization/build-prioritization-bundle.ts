import { normalizeOperationalText } from "@/services/explainability/text";
import { aggregateRemediationCandidates } from "@/services/remediation-prioritization/aggregate-candidates";
import { buildPrioritizationExplainLines } from "@/services/remediation-prioritization/explain-prioritization";
import {
  classifyLeverage,
  estimateModeledRemediationGains,
  leverageScoreFromGains,
} from "@/services/remediation-prioritization/estimate-modeled-gains";
import { mergeWeaknessSignalsAcrossRuns } from "@/services/remediation-prioritization/merge-weaknesses";

import type { OrganizationalRiskAnalysis } from "@/services/risk-engine/analyze-organization";
import type {
  RemediationPrioritizationBundle,
  RemediationPrioritizationEntry,
} from "@/types/remediation-prioritization";
import type { SimulationRunResult } from "@/types/simulation";

const CLASS_ORDER: Record<RemediationPrioritizationEntry["leverageClass"], number> = {
  structural: 0,
  hybrid: 1,
  procedural: 2,
};

function compositeScore(
  base: number,
  leverageClass: RemediationPrioritizationEntry["leverageClass"],
  gainTotal: number,
): number {
  const mult =
    leverageClass === "structural" ? 1.12 : leverageClass === "hybrid" ? 1.04 : 0.97;
  return Math.round(base * mult + gainTotal * 3.2);
}

export function buildRemediationPrioritizationBundle(input: {
  organizationId: string;
  analysis: OrganizationalRiskAnalysis;
  simulationRuns: readonly SimulationRunResult[];
}): RemediationPrioritizationBundle {
  const generatedAt = new Date().toISOString();
  const candidates = aggregateRemediationCandidates(input.simulationRuns);
  const weaknesses = mergeWeaknessSignalsAcrossRuns(input.simulationRuns);

  const entries: RemediationPrioritizationEntry[] = candidates.map((c) => {
    const modeledGains = estimateModeledRemediationGains(c, input.analysis, weaknesses);
    const leverageClass = classifyLeverage(c.category, modeledGains, input.analysis.exposure);
    const ls = leverageScoreFromGains(modeledGains);
    const comp = compositeScore(c.basePriorityScore, leverageClass, ls);
    const { lines, structuralSignals } = buildPrioritizationExplainLines({
      category: c.category,
      leverageClass,
      gains: modeledGains,
      contributingScenarioCount: c.contributingScenarioIds.length,
    });

    return {
      rank: 0,
      title: c.title,
      rationale: c.rationale,
      category: c.category,
      leverageClass,
      basePriorityScore: c.basePriorityScore,
      compositeScore: comp,
      modeledGains,
      explainability: { lines, structuralSignals },
      targetNodeIds: c.targetNodeIds,
      contributingScenarioIds: c.contributingScenarioIds,
    };
  });

  const sorted = [...entries].sort((a, b) => {
    const co = CLASS_ORDER[a.leverageClass] - CLASS_ORDER[b.leverageClass];
    if (co !== 0) return co;
    if (b.compositeScore !== a.compositeScore) return b.compositeScore - a.compositeScore;
    return a.title.localeCompare(b.title);
  });

  const ranked = sorted.map((e, i) => ({ ...e, rank: i + 1 }));

  const top = ranked[0];
  const exp = input.analysis.exposure;
  const portfolioNarrative = top
    ? normalizeOperationalText(
        [
          `Top modeled stabilization lever: “${top.title}” (${top.leverageClass} leverage, composite ${top.compositeScore}).`,
          exp.highVendorConcentration
            ? "Vendor concentration is elevated — vendor- and diversification-class remediations receive modeled relief credit."
            : "Vendor concentration is not flagged as acute — propagation and identity-class remediations dominate modeled dampening value.",
          exp.privilegedAccessRisk === "high"
            ? "Privileged access risk is high — identity and access remediations accrue propagation dampening points in this index."
            : "Privileged access risk is not in the highest bucket — still review access remediations where hubs are dense.",
        ].join(" "),
      )
    : normalizeOperationalText(
        "No ranked remediations were produced — run applicable simulations after the graph is populated.",
      );

  const methodologyNote = normalizeOperationalText(
    "Priorities merge simulation templates with exposure and weakness tags. Scores are deterministic indices for ordering — not measured ROI, not AI-generated advice, and not incident predictions.",
  );

  return {
    schemaVersion: "1",
    generatedAt,
    organizationId: input.organizationId,
    entries: ranked,
    portfolioNarrative,
    methodologyNote,
  };
}
