import "server-only";

import type { OrganizationalRiskAnalysis } from "@/services/risk-engine/analyze-organization";
import type {
  MaturityProgressionStage,
  ResilienceTrendInterpretation,
  StrategicResilienceNarrative,
} from "@/types/resilience-journey";

export function composeStrategicResilienceNarratives(input: {
  analysis: OrganizationalRiskAnalysis;
  activeStage: MaturityProgressionStage;
  stages: readonly MaturityProgressionStage[];
  trend: ResilienceTrendInterpretation;
}): StrategicResilienceNarrative[] {
  const pri = input.analysis.scores.organizationalRiskIndex;
  const sorted = [...input.analysis.scores.preparedRiskIndex.subcategories].sort(
    (a, b) => b.weightedContribution - a.weightedContribution,
  );
  const top = sorted.slice(0, 3).map((s) => `${s.label} (${s.weightedContribution.toFixed(1)} pts)`);

  const narratives: StrategicResilienceNarrative[] = [
    {
      id: "where_you_operate",
      headline: "Where the operating model sits today",
      paragraphs: [
        `The active journey emphasis is "${input.activeStage.title}" — ${input.activeStage.operationalIntent}`,
        `Portfolio organizational risk index is ${pri}/100 in this graph revision. Dominant weighted contributors: ${top.join("; ")}.`,
      ],
      sources: [
        "resilience_journey:active_stage",
        "prepared_risk_index:weighted_contributors",
        "prepared_risk_index:overall",
      ],
    },
    {
      id: "what_creates_fragility",
      headline: "What creates fragility in this slice",
      paragraphs: [
        "Fragility here means modeled structural exposure — concentration, propagation width, recovery gap, and assurance load — not a judgement of team quality.",
        `Stage completion across the five operational phases averages ${Math.round(
          input.stages.reduce((a, s) => a + s.completionPercent, 0) / input.stages.length,
        )}% toward their exit criteria in the deterministic rubric.`,
      ],
      sources: ["resilience_journey:stage_completion", "prepared_risk_index:subcategories"],
    },
    {
      id: "how_resilience_evolves",
      headline: "How resilience evolves in SentinelView",
      paragraphs: [
        "Evolution is evidenced by graph edits, profiling updates, scenario reruns, and organizational memory captures — each produces comparable snapshots with explicit deltas.",
        ...input.trend.summaryLines.map((l) => l),
      ],
      sources: ["organizational_memory:trends", ...input.trend.sources],
    },
    {
      id: "what_improvements_matter",
      headline: "What improvements matter most next",
      paragraphs: [
        `Prioritize the stabilization pathway tied to ${input.activeStage.linkedSubcategories.join(", ")} before expanding scope — sequencing follows modeled strain, not generic maturity slogans.`,
        "Use the improvement pathways list (from deterministic remediation ranking) as execution candidates; each line remains traceable to contributing scenarios and portfolio signals.",
      ],
      sources: ["resilience_journey:pathway_priority", "remediation_prioritization:bundle"],
    },
  ];

  return narratives;
}
