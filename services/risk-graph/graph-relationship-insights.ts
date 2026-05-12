import "server-only";

import { buildDirectedAdjacency, reverseAdjacency } from "@/services/risk-graph/adjacency";

import type { OrganizationalRiskAnalysis } from "@/services/risk-engine/analyze-organization";
import type {
  GraphEdgeKind,
  GraphNode,
  GraphNodeId,
  GraphNodeKind,
  OrganizationalRiskGraph,
} from "@/types/risk-graph";
import type {
  CascadeExposureHighlight,
  ConnectedEntityInsight,
  GraphRelationshipInsights,
  OperationalPathwayLane,
  RelationshipClusterInsight,
} from "@/types/graph-insights";

const PROPAGATION_EDGE_KINDS = new Set<GraphEdgeKind>([
  "depends_on",
  "connected_to",
  "accesses",
  "impacts",
]);

const MIX_LABELS: Record<string, string> = {
  depends_on: "Operational dependency",
  connected_to: "Connectivity",
  accesses: "Access path",
  impacts: "Impact linkage",
};

const CASCADE_KINDS: ReadonlySet<GraphNodeKind> = new Set([
  "system",
  "workflow",
  "vendor",
  "asset",
]);

function nodeMap(graph: OrganizationalRiskGraph): Map<GraphNodeId, GraphNode> {
  const m = new Map<GraphNodeId, GraphNode>();
  for (const n of graph.nodes) {
    m.set(n.id, n);
  }
  return m;
}

function inboundDependsOnCount(graph: OrganizationalRiskGraph, id: GraphNodeId): number {
  let c = 0;
  for (const e of graph.edges) {
    if (e.kind === "depends_on" && e.target === id) c += 1;
  }
  return c;
}

function computeRelationshipMix(graph: OrganizationalRiskGraph) {
  const counts = new Map<string, number>();
  for (const edge of graph.edges) {
    if (!PROPAGATION_EDGE_KINDS.has(edge.kind)) continue;
    counts.set(edge.kind, (counts.get(edge.kind) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([kind, count]) => ({
      kind,
      label: MIX_LABELS[kind] ?? kind.replace(/_/g, " "),
      count,
    }));
}

function countEdges(
  graph: OrganizationalRiskGraph,
  predicate: (e: (typeof graph.edges)[0]) => boolean,
): number {
  let n = 0;
  for (const e of graph.edges) {
    if (!PROPAGATION_EDGE_KINDS.has(e.kind)) continue;
    if (predicate(e)) n += 1;
  }
  return n;
}

function buildClusters(graph: OrganizationalRiskGraph): RelationshipClusterInsight[] {
  const nodes = nodeMap(graph);
  const deliveryKinds: ReadonlySet<GraphNodeKind> = new Set([
    "system",
    "workflow",
    "asset",
  ]);

  const deliverySpine = countEdges(graph, (e) => {
    const s = nodes.get(e.source)?.kind;
    const t = nodes.get(e.target)?.kind;
    if (!s || !t) return false;
    return (
      deliveryKinds.has(s) &&
      deliveryKinds.has(t) &&
      (e.kind === "depends_on" || e.kind === "connected_to" || e.kind === "accesses")
    );
  });

  const vendorBridge = countEdges(graph, (e) => {
    const s = nodes.get(e.source)?.kind;
    const t = nodes.get(e.target)?.kind;
    return s === "vendor" || t === "vendor" || s === "external_entity" || t === "external_entity";
  });

  const accessIdentity = countEdges(graph, (e) => {
    const s = nodes.get(e.source)?.kind;
    const t = nodes.get(e.target)?.kind;
    if (!s || !t) return false;
    const accessLane =
      (s === "user" || s === "privileged_access" || t === "user" || t === "privileged_access") &&
      (e.kind === "accesses" || e.kind === "depends_on");
    return accessLane;
  });

  const assuranceWeave = countEdges(graph, (e) => {
    const s = nodes.get(e.source)?.kind;
    const t = nodes.get(e.target)?.kind;
    return (
      s === "control" ||
      t === "control" ||
      s === "compliance_obligation" ||
      t === "compliance_obligation"
    );
  });

  const raw: RelationshipClusterInsight[] = [
    {
      id: "delivery-spine",
      title: "Delivery spine",
      description:
        "Systems, workflows, and assets linked by dependencies and access — where operational work routes and pauses propagate.",
      edgeCount: deliverySpine,
      heat: 0,
    },
    {
      id: "vendor-bridge",
      title: "External bridge",
      description:
        "Vendor and external channels that extend timelines and shared failure modes into delivery.",
      edgeCount: vendorBridge,
      heat: 0,
    },
    {
      id: "access-identity",
      title: "People & privileged paths",
      description:
        "Human and privileged-access edges that shape coordination load when controls tighten or fail.",
      edgeCount: accessIdentity,
      heat: 0,
    },
    {
      id: "assurance-weave",
      title: "Assurance weave",
      description:
        "Controls and obligations interlaced with delivery — where evidence and governance absorb attention.",
      edgeCount: assuranceWeave,
      heat: 0,
    },
  ];

  const max = Math.max(1, ...raw.map((c) => c.edgeCount));
  return raw.map((c) => ({
    ...c,
    heat: Math.round((c.edgeCount / max) * 100),
  }));
}

function buildPathways(graph: OrganizationalRiskGraph): OperationalPathwayLane[] {
  const depends = countEdges(graph, (e) => e.kind === "depends_on");
  const access = countEdges(graph, (e) => e.kind === "accesses");
  const connectImpact = countEdges(
    graph,
    (e) => e.kind === "connected_to" || e.kind === "impacts",
  );

  return [
    {
      id: "lane-dependency",
      title: "Dependency-led pathways",
      description:
        "Hard operational sequencing — what must stay up for downstream work to continue.",
      edgeCount: depends,
    },
    {
      id: "lane-access",
      title: "Execution & access pathways",
      description:
        "Who and what can reach critical surfaces; shapes blast radius when credentials or sessions strain.",
      edgeCount: access,
    },
    {
      id: "lane-connectivity",
      title: "Connectivity & cross-impact",
      description:
        "Lateral links and declared impacts that widen how disruption moves without new dependencies.",
      edgeCount: connectImpact,
    },
  ];
}

function uniqueNeighborCount(
  id: GraphNodeId,
  forward: ReturnType<typeof buildDirectedAdjacency>,
  reverse: ReturnType<typeof reverseAdjacency>,
): number {
  const outs = forward.get(id) ?? [];
  const ins = reverse.get(id) ?? [];
  return new Set([...outs, ...ins]).size;
}

function buildTopConnected(
  graph: OrganizationalRiskGraph,
  nodeScores: Record<GraphNodeId, number>,
): ConnectedEntityInsight[] {
  const forward = buildDirectedAdjacency(graph, PROPAGATION_EDGE_KINDS);
  const reverse = reverseAdjacency(forward);
  const rows: ConnectedEntityInsight[] = [];

  for (const n of graph.nodes) {
    if (n.kind === "organization") continue;
    const connectionCount = uniqueNeighborCount(n.id, forward, reverse);
    if (connectionCount === 0) continue;
    const score = Math.round(nodeScores[n.id] ?? 0);
    const pressureIndex = Math.min(
      100,
      Math.round(connectionCount * 8 + score * 0.35),
    );
    rows.push({
      id: n.id,
      label: n.label || n.id,
      kind: n.kind,
      connectionCount,
      inboundDependencyEdges: inboundDependsOnCount(graph, n.id),
      nodeScore: score,
      pressureIndex,
    });
  }

  return rows
    .sort(
      (a, b) =>
        b.connectionCount - a.connectionCount ||
        b.pressureIndex - a.pressureIndex ||
        a.label.localeCompare(b.label),
    )
    .slice(0, 8);
}

function buildCascadeHighlights(
  graph: OrganizationalRiskGraph,
  reachability: ReadonlyMap<GraphNodeId, ReadonlySet<GraphNodeId>>,
  maxHops: number,
): CascadeExposureHighlight[] {
  const nodes = nodeMap(graph);
  const rows: CascadeExposureHighlight[] = [];

  for (const n of graph.nodes) {
    if (!CASCADE_KINDS.has(n.kind)) continue;
    const set = reachability.get(n.id);
    const downstreamTouchpoints = set ? set.size : 1;
    if (downstreamTouchpoints < 2) continue;
    rows.push({
      id: n.id,
      label: n.label || n.id,
      kind: n.kind,
      downstreamTouchpoints,
      summary: `Within ${maxHops} hops of propagation-class edges, ${downstreamTouchpoints} modeled elements sit in this element’s downstream cone — useful for cascade rehearsal, not a live blast forecast.`,
    });
  }

  return rows
    .sort((a, b) => b.downstreamTouchpoints - a.downstreamTouchpoints || a.label.localeCompare(b.label))
    .slice(0, 6);
}

function inventoryByKind(graph: OrganizationalRiskGraph): Record<string, number> {
  const summary: Record<string, number> = {};
  for (const n of graph.nodes) {
    summary[n.kind] = (summary[n.kind] ?? 0) + 1;
  }
  return summary;
}

function buildConcentrationCallouts(
  graph: OrganizationalRiskGraph,
  exposure: OrganizationalRiskAnalysis["exposure"],
): string[] {
  const nodes = nodeMap(graph);
  const out: string[] = [];

  if (exposure.highVendorConcentration) {
    out.push(
      "Vendor blast-radius signals are elevated — external dependencies deserve explicit ownership in runbooks and renewals.",
    );
  }

  for (const hubId of exposure.dependencyHubs.slice(0, 4)) {
    const label = nodes.get(hubId)?.label ?? hubId;
    const nIn = inboundDependsOnCount(graph, hubId);
    if (nIn >= 2) {
      out.push(
        `${label} consolidates ${nIn} inbound operational dependencies — a natural coordination choke point, not a judgment of failure.`,
      );
    }
  }

  if (exposure.criticalSystemArchetypes > 0) {
    out.push(
      `${exposure.criticalSystemArchetypes} critical system archetype(s) anchor delivery — cascades tend to route through them first.`,
    );
  }

  if (out.length === 0) {
    out.push(
      "Concentration is diffuse in the current model — add explicit dependencies to surface where work truly stacks.",
    );
  }

  return out;
}

function pressureSummary(top: ConnectedEntityInsight[]): string {
  const lead = top[0];
  if (!lead) {
    return "As you add propagation-class edges between systems, vendors, and workflows, SentinelView will rank where connection density and preparatory scores intersect.";
  }
  return `${lead.label} (${lead.kind.replace(/_/g, " ")}) carries the highest blend of connection count and modeled intensity in this graph — a practical focal point for sequencing improvements without implying a specific incident.`;
}

function insightBullets(
  analysis: OrganizationalRiskAnalysis,
  top: ConnectedEntityInsight[],
  cascade: CascadeExposureHighlight[],
): string[] {
  const { exposure, graph, propagation } = analysis;
  const bullets: string[] = [];

  bullets.push(
    `${propagation.dependencyReachability.size} downstream views are precomputed (one per node, up to ${propagation.maxDependencyHops} hops) for deterministic cascade staging — not live graph analytics.`,
  );

  if (top[0]) {
    bullets.push(
      `Most interwoven element: ${top[0].label} — ${top[0].connectionCount} relationship endpoints in the propagation view.`,
    );
  }

  if (cascade[0]) {
    bullets.push(
      `Broadest downstream cone (modeled): ${cascade[0].label} — ${cascade[0].downstreamTouchpoints} elements within the propagation window.`,
    );
  }

  bullets.push(
    `${graph.edges.length} relationships are modeled; only dependency-class edges feed cascade math — keep that distinction when briefing technical peers.`,
  );

  if (exposure.privilegedAccessRisk === "high") {
    bullets.push(
      "Privileged access posture reads as high-friction in profiling — identity runbooks and break-glass clarity reduce coordination drag under stress.",
    );
  }

  return bullets.slice(0, 6);
}

export function buildGraphRelationshipInsights(
  analysis: OrganizationalRiskAnalysis,
): GraphRelationshipInsights {
  const { graph, exposure, propagation, scores } = analysis;
  const clusters = buildClusters(graph);
  const pathways = buildPathways(graph);
  const relationshipMix = computeRelationshipMix(graph);
  const topConnected = buildTopConnected(graph, scores.nodeScores);
  const cascadeHighlights = buildCascadeHighlights(
    graph,
    propagation.dependencyReachability,
    propagation.maxDependencyHops,
  );
  const concentrationCallouts = buildConcentrationCallouts(graph, exposure);

  return {
    generatedAt: graph.generatedAt,
    clusters,
    pathways,
    relationshipMix,
    topConnected,
    cascadeHighlights,
    concentrationCallouts,
    dependencyPressureSummary: pressureSummary(topConnected),
    insightBullets: insightBullets(analysis, topConnected, cascadeHighlights),
    inventoryByKind: inventoryByKind(graph),
  };
}
