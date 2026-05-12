import "server-only";

import { buildDirectedAdjacency } from "@/services/risk-graph/adjacency";
import { inDegreeDependsOn } from "@/services/risk-viz/dependency-helpers";

import type { OrganizationalRiskAnalysis } from "@/services/risk-engine/analyze-organization";
import type { GraphEdgeKind, GraphNodeId, GraphNodeKind } from "@/types/risk-graph";
import type {
  DependencyEdgeMix,
  OperationalRiskVizPayload,
  OperationalZoneId,
  OperationalZoneViz,
  PropagationStageViz,
} from "@/types/risk-viz";

const PROPAGATION_EDGE_KINDS = new Set<GraphEdgeKind>([
  "depends_on",
  "connected_to",
  "accesses",
  "impacts",
]);

const EDGE_LABELS: Record<string, string> = {
  depends_on: "Operational dependency",
  connected_to: "Connectivity",
  accesses: "Access path",
  impacts: "Impact linkage",
};

const ZONE_MEMBERS: Record<OperationalZoneId, readonly GraphNodeKind[]> = {
  delivery: ["system", "workflow", "asset"],
  ecosystem: ["vendor", "external_entity"],
  access: ["user", "privileged_access"],
  assurance: ["control", "compliance_obligation"],
  anchor: ["organization"],
};

function nodeLabelLookup(graph: OrganizationalRiskAnalysis["graph"]): Map<GraphNodeId, string> {
  const m = new Map<GraphNodeId, string>();
  for (const n of graph.nodes) {
    m.set(n.id, n.label || n.id);
  }
  return m;
}

function organizationSeeds(graph: OrganizationalRiskAnalysis["graph"]): GraphNodeId[] {
  const orgs = graph.nodes.filter((n) => n.kind === "organization").map((n) => n.id);
  if (orgs.length > 0) {
    return [...orgs].sort((a, b) => a.localeCompare(b));
  }
  const sorted = [...graph.nodes].sort((a, b) => a.id.localeCompare(b.id));
  return sorted[0] ? [sorted[0].id] : [];
}

function buildPropagationLayers(
  graph: OrganizationalRiskAnalysis["graph"],
  forward: ReadonlyMap<GraphNodeId, readonly GraphNodeId[]>,
  nodeScores: Record<GraphNodeId, number>,
  labels: Map<GraphNodeId, string>,
  maxDisplayLayers: number,
): PropagationStageViz[] {
  const seeds = organizationSeeds(graph);
  if (seeds.length === 0) {
    return [];
  }

  const layers: GraphNodeId[][] = [];
  let frontier = new Set<GraphNodeId>(seeds);
  const visited = new Set<GraphNodeId>(seeds);
  layers.push([...seeds].sort((a, b) => a.localeCompare(b)));

  const maxHops = 8;
  for (let h = 0; h < maxHops; h += 1) {
    const next = new Set<GraphNodeId>();
    for (const id of frontier) {
      const outs = forward.get(id);
      if (!outs) continue;
      for (const t of outs) {
        if (!visited.has(t)) {
          visited.add(t);
          next.add(t);
        }
      }
    }
    if (next.size === 0) break;
    layers.push([...next].sort((a, b) => a.localeCompare(b)));
    frontier = next;
  }

  const titles = [
    "Anchor",
    "Direct reach",
    "Secondary spread",
    "Extended network",
    "Distant dependencies",
    "Outer ring",
    "Further reach",
    "Periphery",
  ];

  const condensed: PropagationStageViz[] = [];
  let layerIndex = 0;

  while (layerIndex < layers.length && condensed.length < maxDisplayLayers) {
    const isLastSlot = condensed.length === maxDisplayLayers - 1;
    const remainingLayers = layers.length - layerIndex;
    const mergeRest = isLastSlot && remainingLayers > 1;

    const rawIds = mergeRest
      ? layers.slice(layerIndex).flat()
      : layers[layerIndex]!;
    const unique = [...new Set(rawIds)].sort((a, b) => a.localeCompare(b));

    const scores = unique.map((id) => nodeScores[id] ?? 0);
    const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
    const max = scores.length ? Math.max(...scores) : 0;
    const fragilityHint = Math.min(100, Math.round(avg * 0.6 + max * 0.4));

    const sampleLabels = unique
      .slice(0, 3)
      .map((id) => labels.get(id) ?? id)
      .map((s) => (s.length > 42 ? `${s.slice(0, 39)}…` : s));

    const depth = condensed.length;
    condensed.push({
      depth,
      title: mergeRest ? "Consolidated further reach" : titles[depth] ?? `Hop ${depth}`,
      nodeCount: unique.length,
      sampleLabels,
      fragilityHint,
    });

    if (mergeRest) break;
    layerIndex += 1;
  }

  return condensed;
}

function buildZones(
  graph: OrganizationalRiskAnalysis["graph"],
  nodeScores: Record<GraphNodeId, number>,
): OperationalZoneViz[] {
  const zoneMeta: Array<{
    id: OperationalZoneId;
    title: string;
    description: string;
  }> = [
    {
      id: "anchor",
      title: "Organizational anchor",
      description: "Where ownership and accountability concentrate in the model.",
    },
    {
      id: "delivery",
      title: "Delivery & assets",
      description: "Systems, workflows, and assets that carry day-to-day operations.",
    },
    {
      id: "ecosystem",
      title: "External ecosystem",
      description: "Vendors and external entities that extend your blast radius.",
    },
    {
      id: "access",
      title: "Access & identity",
      description: "People and privileged access patterns that shape coordination load.",
    },
    {
      id: "assurance",
      title: "Assurance",
      description: "Controls and obligations that govern how disruption is absorbed.",
    },
  ];

  return zoneMeta.map((meta) => {
    const kinds = ZONE_MEMBERS[meta.id];
    const nodes = graph.nodes.filter((n) => kinds.includes(n.kind));
    const scores = nodes.map((n) => nodeScores[n.id] ?? 0);
    const avgRiskScore = scores.length
      ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
      : 0;
    const maxRiskScore = scores.length ? Math.round(Math.max(...scores)) : 0;
    return {
      id: meta.id,
      title: meta.title,
      description: meta.description,
      nodeCount: nodes.length,
      avgRiskScore,
      maxRiskScore,
    };
  });
}

function buildDependencyMix(graph: OrganizationalRiskAnalysis["graph"]): DependencyEdgeMix[] {
  const counts = new Map<string, number>();
  for (const edge of graph.edges) {
    if (!PROPAGATION_EDGE_KINDS.has(edge.kind)) continue;
    counts.set(edge.kind, (counts.get(edge.kind) ?? 0) + 1);
  }
  const rows: DependencyEdgeMix[] = [];
  for (const [kind, count] of [...counts.entries()].sort((a, b) => b[1] - a[1])) {
    rows.push({
      kind,
      label: EDGE_LABELS[kind] ?? kind.replace(/_/g, " "),
      count,
    });
  }
  return rows;
}

export function buildOperationalRiskVizPayload(
  analysis: OrganizationalRiskAnalysis,
): OperationalRiskVizPayload {
  const { graph, propagation, scores } = analysis;
  const labels = nodeLabelLookup(graph);
  const dependsIn = inDegreeDependsOn(graph);
  const hubs = analysis.exposure.dependencyHubs.slice(0, 4).map((id) => ({
    nodeId: id,
    label: labels.get(id) ?? id,
    inboundDependsOn: dependsIn.get(id) ?? 0,
  }));

  const forward = buildDirectedAdjacency(graph, PROPAGATION_EDGE_KINDS);
  const propagationStages = buildPropagationLayers(
    graph,
    forward,
    scores.nodeScores,
    labels,
    5,
  );

  return {
    generatedAt: graph.generatedAt,
    organizationalRiskIndex: scores.organizationalRiskIndex,
    dependencyEdges: buildDependencyMix(graph),
    hubs,
    propagationStages,
    zones: buildZones(graph, scores.nodeScores),
    hubCount: analysis.exposure.dependencyHubs.length,
    maxPropagationHops: propagation.maxDependencyHops,
  };
}
