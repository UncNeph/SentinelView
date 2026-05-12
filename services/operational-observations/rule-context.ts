import type { OrganizationalRiskAnalysis } from "@/services/risk-engine/analyze-organization";

import type { PreparedRiskSubcategoryId, PreparedRiskSubcategoryScore } from "@/types/prepared-risk-index";
import type { SimulationRunResult } from "@/types/simulation";

export type ObservationRuleContext = {
  priById: ReadonlyMap<PreparedRiskSubcategoryId, PreparedRiskSubcategoryScore>;
  exposure: OrganizationalRiskAnalysis["exposure"];
  propagationMaxHops: number;
  hubCount: number;
  vendorNodeCount: number;
  userNodeCount: number;
  workflowNodeCount: number;
  systemNodeCount: number;
  amplificationNarrativeCount: number;
  simulationStats: {
    count: number;
    meanStrain: number;
    maxBlast: number;
  } | null;
};

function subMap(pri: OrganizationalRiskAnalysis["scores"]["preparedRiskIndex"]): ReadonlyMap<
  PreparedRiskSubcategoryId,
  PreparedRiskSubcategoryScore
> {
  return new Map(pri.subcategories.map((s) => [s.id, s] as const));
}

export function buildObservationRuleContext(
  analysis: OrganizationalRiskAnalysis,
  simulations?: readonly SimulationRunResult[],
): ObservationRuleContext {
  const { graph, exposure, propagation, scores } = analysis;
  const pri = scores.preparedRiskIndex;

  let simulationStats: ObservationRuleContext["simulationStats"] = null;
  if (simulations && simulations.length > 0) {
    let sumStrain = 0;
    let maxBlast = 0;
    for (const r of simulations) {
      const s = r.operationalPropagation.operationalStrainIndex;
      sumStrain += s;
      maxBlast = Math.max(maxBlast, r.blastRadius.score);
    }
    simulationStats = {
      count: simulations.length,
      meanStrain: sumStrain / simulations.length,
      maxBlast,
    };
  }

  return {
    priById: subMap(pri),
    exposure,
    propagationMaxHops: propagation.maxDependencyHops,
    hubCount: exposure.dependencyHubs.length,
    vendorNodeCount: exposure.vendorNodes,
    userNodeCount: graph.nodes.filter((n) => n.kind === "user").length,
    workflowNodeCount: graph.nodes.filter((n) => n.kind === "workflow").length,
    systemNodeCount: graph.nodes.filter((n) => n.kind === "system").length,
    amplificationNarrativeCount: pri.amplificationNarratives.length,
    simulationStats,
  };
}

export function raw(ctx: ObservationRuleContext, id: PreparedRiskSubcategoryId): number {
  return ctx.priById.get(id)?.rawScore ?? 0;
}
