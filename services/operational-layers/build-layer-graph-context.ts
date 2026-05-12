import { organizationNodeId, systemArchetypeNodeId } from "@/services/risk-graph/node-ids";

import type { SimulationContext } from "@/services/simulation-engine/context";

import type {
  GraphNode,
  GraphNodeId,
  OrganizationalExposureSnapshot,
  OrganizationalRiskGraph,
} from "@/types/risk-graph";

export type OperationalLayerGraphContext = {
  graph: OrganizationalRiskGraph;
  exposure: OrganizationalExposureSnapshot;
  orgNodeId: GraphNodeId | null;
  identitySystemId: GraphNodeId | null;
  erpSystemId: GraphNodeId | null;
  customerFacingSystemId: GraphNodeId | null;
  dataPlatformId: GraphNodeId | null;
  financeSystemId: GraphNodeId | null;
  userNodes: readonly GraphNode[];
  vendorNodes: readonly GraphNode[];
  workflowNodes: readonly GraphNode[];
  privilegedNode: GraphNode | null;
  backupFragility: "low" | "moderate" | "high";
  dependencyHubs: ReadonlySet<GraphNodeId>;
};

function findSystem(graph: OrganizationalRiskGraph, archetype: string): GraphNodeId | null {
  const id = systemArchetypeNodeId(archetype);
  return graph.nodes.some((n) => n.id === id) ? id : null;
}

function backupFragilityFromGraph(graph: OrganizationalRiskGraph, orgNodeId: GraphNodeId | null) {
  const orgNode = orgNodeId ? graph.nodes.find((n) => n.id === orgNodeId) : undefined;
  const resilience = orgNode?.risk.resilienceScore ?? 0.55;
  const backupFragility: OperationalLayerGraphContext["backupFragility"] =
    resilience >= 0.72 ? "low" : resilience >= 0.48 ? "moderate" : "high";
  return backupFragility;
}

export function buildOperationalLayerGraphContext(
  graph: OrganizationalRiskGraph,
  exposure: OrganizationalExposureSnapshot,
): OperationalLayerGraphContext {
  const orgId = organizationNodeId(graph.organizationId);
  const orgNodeId = graph.nodes.some((n) => n.id === orgId) ? orgId : null;

  const userNodes = graph.nodes
    .filter((n) => n.kind === "user")
    .sort((a, b) => a.id.localeCompare(b.id));
  const vendorNodes = graph.nodes
    .filter((n) => n.kind === "vendor")
    .sort((a, b) => a.id.localeCompare(b.id));
  const workflowNodes = graph.nodes
    .filter((n) => n.kind === "workflow")
    .sort((a, b) => a.id.localeCompare(b.id));
  const privilegedNode = graph.nodes.find((n) => n.kind === "privileged_access") ?? null;

  return {
    graph,
    exposure,
    orgNodeId,
    identitySystemId: findSystem(graph, "identity_email"),
    erpSystemId: findSystem(graph, "erp"),
    customerFacingSystemId: findSystem(graph, "customer_facing_apps"),
    dataPlatformId: findSystem(graph, "data_platform"),
    financeSystemId: findSystem(graph, "finance_systems"),
    userNodes,
    vendorNodes,
    workflowNodes,
    privilegedNode,
    backupFragility: backupFragilityFromGraph(graph, orgNodeId),
    dependencyHubs: new Set(exposure.dependencyHubs),
  };
}

export function operationalLayerGraphContextFromSimulation(
  ctx: SimulationContext,
): OperationalLayerGraphContext {
  return {
    graph: ctx.graph,
    exposure: ctx.analysis.exposure,
    orgNodeId: ctx.derived.orgNodeId,
    identitySystemId: ctx.derived.identitySystemId,
    erpSystemId: ctx.derived.erpSystemId,
    customerFacingSystemId: ctx.derived.customerFacingSystemId,
    dataPlatformId: ctx.derived.dataPlatformId,
    financeSystemId: ctx.derived.financeSystemId,
    userNodes: ctx.derived.userNodes,
    vendorNodes: ctx.derived.vendorNodes,
    workflowNodes: ctx.derived.workflowNodes,
    privilegedNode: ctx.derived.privilegedNode,
    backupFragility: ctx.derived.backupFragility,
    dependencyHubs: new Set(ctx.analysis.exposure.dependencyHubs),
  };
}
