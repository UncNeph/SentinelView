import type { GraphEdgeKind, GraphNodeId, OrganizationalRiskGraph } from "@/types/risk-graph";

export type DirectedAdjacency = ReadonlyMap<GraphNodeId, readonly GraphNodeId[]>;

function sortUniqueIds(ids: Iterable<GraphNodeId>): GraphNodeId[] {
  return [...new Set(ids)].sort((a, b) => a.localeCompare(b));
}

export function buildDirectedAdjacency(
  graph: OrganizationalRiskGraph,
  kinds: ReadonlySet<GraphEdgeKind>,
): DirectedAdjacency {
  const map = new Map<GraphNodeId, GraphNodeId[]>();

  for (const edge of graph.edges) {
    if (!kinds.has(edge.kind)) continue;
    const list = map.get(edge.source);
    if (list) {
      list.push(edge.target);
    } else {
      map.set(edge.source, [edge.target]);
    }
  }

  const frozen = new Map<GraphNodeId, readonly GraphNodeId[]>();
  for (const [k, v] of map.entries()) {
    frozen.set(k, sortUniqueIds(v));
  }
  return frozen;
}

export function reverseAdjacency(forward: DirectedAdjacency): DirectedAdjacency {
  const map = new Map<GraphNodeId, GraphNodeId[]>();
  for (const [source, targets] of forward.entries()) {
    for (const t of targets) {
      const list = map.get(t);
      if (list) {
        list.push(source);
      } else {
        map.set(t, [source]);
      }
    }
  }
  const frozen = new Map<GraphNodeId, readonly GraphNodeId[]>();
  for (const [k, v] of map.entries()) {
    frozen.set(k, sortUniqueIds(v));
  }
  return frozen;
}
