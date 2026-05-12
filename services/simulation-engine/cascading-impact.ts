import type { SimulationContext } from "@/services/simulation-engine/context";
import { computeOperationalPropagation } from "@/services/simulation-engine/operational-propagation";

import type { GraphNodeId } from "@/types/risk-graph";
import type { CascadingImpactSummary } from "@/types/simulation";
import type { OperationalPropagationResult } from "@/types/operational-propagation";

function sortIds(ids: Iterable<GraphNodeId>): GraphNodeId[] {
  return [...new Set(ids)].sort((a, b) => a.localeCompare(b));
}

function cascadeNarrativeFromPropagation(
  prop: OperationalPropagationResult,
  byKind: Record<string, number>,
): string[] {
  const lines: string[] = [];
  lines.push(
    `Weighted cascade expansion (depth ≤ ${prop.maxDepth}) reached ${prop.affectedNodeIds.length} nodes with strain index ${prop.operationalStrainIndex.toFixed(2)}/5.`,
  );
  if (byKind.user) {
    lines.push(
      `Workforce-facing nodes (${byKind.user} user anchors) absorb coordination load as teams verify access and reroute work.`,
    );
  }
  if (byKind.workflow) {
    lines.push(
      `${byKind.workflow} workflow${byKind.workflow === 1 ? "" : "s"} act as operational bottlenecks when upstream dependencies stall.`,
    );
  }
  if (byKind.system) {
    lines.push(
      `${byKind.system} system archetype${byKind.system === 1 ? "" : "s"} carry structural dependency — strain concentrates where delivery paths converge.`,
    );
  }
  if (byKind.vendor) {
    lines.push(
      `${byKind.vendor} vendor relationship${byKind.vendor === 1 ? "" : "s"} synchronize recovery calendars and extend external coordination.`,
    );
  }
  if (lines.length === 1) {
    lines.push(
      "The graph is still thin in this slice — add depends_on and workflow hand-offs to deepen the operational story.",
    );
  }
  return lines;
}

export function buildCascadingImpactSummary(
  ctx: SimulationContext,
  prop: OperationalPropagationResult,
): CascadingImpactSummary {
  const affectedNodeIds = sortIds(prop.affectedNodeIds);
  const byKind: Record<string, number> = {};
  for (const id of affectedNodeIds) {
    const node = ctx.graph.nodes.find((n) => n.id === id);
    const kind = node?.kind ?? "unknown";
    byKind[kind] = (byKind[kind] ?? 0) + 1;
  }

  const cascadeNarrative = cascadeNarrativeFromPropagation(prop, byKind);

  return {
    affectedNodeIds,
    affectedByKind: byKind,
    cascadeNarrative,
  };
}

/**
 * Deterministic cascade scope from scenario seeds using the operational propagation engine.
 */
export function computeCascadingImpact(
  ctx: SimulationContext,
  seeds: readonly GraphNodeId[],
): CascadingImpactSummary {
  return buildCascadingImpactSummary(ctx, computeOperationalPropagation(ctx, seeds));
}
