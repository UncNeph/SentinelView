import type { OperationalLayerId } from "@/types/operational-layers";
import type { GraphEdge, GraphNode, GraphNodeKind } from "@/types/risk-graph";

import type { OperationalLayerGraphContext } from "@/services/operational-layers/build-layer-graph-context";

const PROPAGATION_EDGE_KINDS = new Set<GraphEdge["kind"]>([
  "depends_on",
  "connected_to",
  "accesses",
  "impacts",
]);

const STRUCTURAL_KINDS = new Set<GraphNodeKind>([
  "system",
  "vendor",
  "workflow",
  "asset",
  "organization",
  "user",
  "privileged_access",
  "control",
  "compliance_obligation",
]);

/**
 * Node-level lens membership for organizational modeling (shared graph vocabulary).
 */
export function operationalLayersForNodeInGraph(
  node: GraphNode,
  gc: OperationalLayerGraphContext,
): Set<OperationalLayerId> {
  const out = new Set<OperationalLayerId>();
  const id = node.id;

  if (STRUCTURAL_KINDS.has(node.kind)) {
    out.add("dependency");
  }

  if (
    node.kind === "user" ||
    node.kind === "privileged_access" ||
    id === gc.identitySystemId
  ) {
    out.add("identity");
  }

  if (node.kind === "vendor") {
    out.add("vendor");
  }

  if (node.kind === "workflow") {
    out.add("workflow");
  }

  if (
    (node.kind === "system" || node.kind === "workflow") &&
    ((node.risk.recoveryComplexity ?? 0) >= 0.48 || gc.backupFragility === "high")
  ) {
    out.add("recovery");
  }

  if (node.kind === "organization" || node.kind === "external_entity" || node.kind === "user") {
    out.add("communication");
  }

  if (node.kind === "compliance_obligation" || node.kind === "control") {
    out.add("compliance");
  }

  if (gc.dependencyHubs.has(id) || (node.risk.blastRadius ?? 0) >= 0.56) {
    out.add("operational_concentration");
  }

  if (out.size === 0) {
    out.add("dependency");
  }

  return out;
}

/**
 * Hop-level lenses for propagation hops (deterministic cross-layer coupling inputs).
 */
export function operationalLayersForHopInGraph(
  edge: GraphEdge,
  source: GraphNode,
  target: GraphNode,
  gc: OperationalLayerGraphContext,
): Set<OperationalLayerId> {
  const out = new Set<OperationalLayerId>();
  if (!PROPAGATION_EDGE_KINDS.has(edge.kind)) {
    return out;
  }

  out.add("dependency");
  for (const L of operationalLayersForNodeInGraph(source, gc)) {
    out.add(L);
  }
  for (const L of operationalLayersForNodeInGraph(target, gc)) {
    out.add(L);
  }

  if (edge.kind === "protects") {
    out.add("compliance");
  }

  if (
    edge.kind === "accesses" &&
    (source.kind === "user" || target.kind === "user") &&
    (source.kind === "system" || target.kind === "system" || source.kind === "workflow" || target.kind === "workflow")
  ) {
    out.add("identity");
  }

  return out;
}

export function dependencyParticipantNodeIds(graph: OperationalLayerGraphContext["graph"]): Set<string> {
  const ids = new Set<string>();
  for (const e of graph.edges) {
    if (!PROPAGATION_EDGE_KINDS.has(e.kind)) continue;
    ids.add(e.source);
    ids.add(e.target);
  }
  return ids;
}
