import type { GraphNodeId, OrganizationalRiskGraph } from "@/types/risk-graph";

export function inDegreeDependsOn(
  graph: OrganizationalRiskGraph,
): Map<GraphNodeId, number> {
  const map = new Map<GraphNodeId, number>();
  for (const edge of graph.edges) {
    if (edge.kind !== "depends_on") continue;
    map.set(edge.target, (map.get(edge.target) ?? 0) + 1);
  }
  return map;
}
