import type { SimulationContext } from "@/services/simulation-engine/context";

import type { GraphNodeId } from "@/types/risk-graph";
import type { BlastRadiusEstimate } from "@/types/simulation";

export function estimateBlastRadius(
  ctx: SimulationContext,
  affected: ReadonlySet<GraphNodeId>,
): BlastRadiusEstimate {
  const totalNodes = Math.max(1, ctx.graph.nodes.length);
  const affectedCount = affected.size;

  let criticalSystemsInScope = 0;
  for (const id of affected) {
    const node = ctx.graph.nodes.find((n) => n.id === id);
    if (
      node?.kind === "system" &&
      String(node.metadata.criticality ?? "") === "critical"
    ) {
      criticalSystemsInScope += 1;
    }
  }

  const coverage = affectedCount / totalNodes;
  const criticalBoost = Math.min(25, criticalSystemsInScope * 12);
  const score = Math.min(
    100,
    Math.round(coverage * 62 + criticalBoost + (ctx.analysis.exposure.highVendorConcentration ? 8 : 0)),
  );

  const summaryParts = [
    `Roughly ${affectedCount} of ${totalNodes} modeled nodes are within the dependency cascade window.`,
  ];
  if (criticalSystemsInScope > 0) {
    summaryParts.push(
      `${criticalSystemsInScope} critical system archetype${criticalSystemsInScope === 1 ? "" : "s"} materially widen operational blast radius.`,
    );
  } else {
    summaryParts.push(
      "No critical system archetypes were caught in-scope — impact is meaningful but less structurally anchored.",
    );
  }

  return {
    score,
    affectedCount,
    summary: summaryParts.join(" "),
  };
}
