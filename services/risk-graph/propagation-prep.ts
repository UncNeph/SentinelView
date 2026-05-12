import { buildDirectedAdjacency, reverseAdjacency } from "@/services/risk-graph/adjacency";

import type { GraphNodeId, OrganizationalRiskGraph, PropagationPrep } from "@/types/risk-graph";

const PROPAGATION_EDGE_KINDS = new Set([
  "depends_on",
  "connected_to",
  "accesses",
  "impacts",
] as const);

function collectReachable(
  seeds: readonly GraphNodeId[],
  forward: ReadonlyMap<GraphNodeId, readonly GraphNodeId[]>,
  maxHops: number,
): ReadonlySet<GraphNodeId> {
  const visited = new Set<GraphNodeId>();
  let frontier = [...new Set(seeds)].sort((a, b) => a.localeCompare(b));

  for (let hop = 0; hop < maxHops; hop += 1) {
    const next: GraphNodeId[] = [];
    for (const node of frontier) {
      visited.add(node);
      const outs = forward.get(node);
      if (!outs) continue;
      for (const target of outs) {
        if (!visited.has(target)) {
          next.push(target);
        }
      }
    }
    frontier = [...new Set(next)].sort((a, b) => a.localeCompare(b));
    if (frontier.length === 0) {
      break;
    }
  }

  return visited;
}

export function buildPropagationPrep(
  graph: OrganizationalRiskGraph,
  maxDependencyHops = 6,
): PropagationPrep {
  const forward = buildDirectedAdjacency(graph, PROPAGATION_EDGE_KINDS);
  const reverse = reverseAdjacency(forward);

  const reachability = new Map<GraphNodeId, ReadonlySet<GraphNodeId>>();
  const sortedSeeds = graph.nodes.map((n) => n.id).sort((a, b) => a.localeCompare(b));
  for (const seed of sortedSeeds) {
    reachability.set(
      seed,
      collectReachable([seed], forward, maxDependencyHops),
    );
  }

  return {
    forward,
    reverse,
    dependencyReachability: reachability,
    maxDependencyHops,
  };
}
