import type { GraphEdge, GraphEdgeKind, GraphNodeId, OrganizationalRiskGraph } from "@/types/risk-graph";

export function edgesFromSource(
  graph: OrganizationalRiskGraph,
  sourceId: GraphNodeId,
  kinds?: ReadonlySet<GraphEdgeKind>,
): readonly GraphEdge[] {
  return graph.edges
    .filter((e) => e.source === sourceId && (!kinds || kinds.has(e.kind)))
    .sort((a, b) => a.id.localeCompare(b.id));
}

export function edgesToTarget(
  graph: OrganizationalRiskGraph,
  targetId: GraphNodeId,
  kinds?: ReadonlySet<GraphEdgeKind>,
): readonly GraphEdge[] {
  return graph.edges
    .filter((e) => e.target === targetId && (!kinds || kinds.has(e.kind)))
    .sort((a, b) => a.id.localeCompare(b.id));
}

export function mapDependencyEndpoints(
  graph: OrganizationalRiskGraph,
): ReadonlyArray<{
  edge: GraphEdge;
  sourceLabel: string;
  targetLabel: string;
}> {
  const labelById = new Map(graph.nodes.map((n) => [n.id, n.label] as const));
  return graph.edges
    .map((edge) => ({
      edge,
      sourceLabel: labelById.get(edge.source) ?? edge.source,
      targetLabel: labelById.get(edge.target) ?? edge.target,
    }))
    .sort((a, b) => a.edge.id.localeCompare(b.edge.id));
}
