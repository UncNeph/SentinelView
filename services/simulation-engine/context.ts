import { organizationNodeId, systemArchetypeNodeId } from "@/services/risk-graph/node-ids";

import type { OrganizationalRiskAnalysis } from "@/services/risk-engine/analyze-organization";
import type { GraphNode, GraphNodeId, OrganizationalRiskGraph } from "@/types/risk-graph";

export type SimulationContext = {
  organizationId: string;
  analysis: OrganizationalRiskAnalysis;
  graph: OrganizationalRiskGraph;
  derived: {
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
    /** Heuristic from user-node exploitability distribution */
    weakIdentityPosture: boolean;
    /** From org resilience score */
    backupFragility: "low" | "moderate" | "high";
  };
};

function findSystem(graph: OrganizationalRiskGraph, archetype: string): GraphNodeId | null {
  const id = systemArchetypeNodeId(archetype);
  return graph.nodes.some((n) => n.id === id) ? id : null;
}

export function buildSimulationContext(
  analysis: OrganizationalRiskAnalysis,
): SimulationContext {
  const { graph, exposure } = analysis;
  const orgNodeId = organizationNodeId(graph.organizationId);

  const userNodes = graph.nodes
    .filter((n) => n.kind === "user")
    .sort((a, b) => a.id.localeCompare(b.id));
  const vendorNodes = graph.nodes
    .filter((n) => n.kind === "vendor")
    .sort((a, b) => a.id.localeCompare(b.id));
  const workflowNodes = graph.nodes
    .filter((n) => n.kind === "workflow")
    .sort((a, b) => a.id.localeCompare(b.id));
  const privilegedNode =
    graph.nodes.find((n) => n.kind === "privileged_access") ?? null;

  const weakIdentityPosture =
    userNodes.length > 0 &&
    userNodes.some((u) => (u.risk.exploitability ?? 0) >= 0.55);

  const orgNode = graph.nodes.find((n) => n.id === orgNodeId);
  const resilience = orgNode?.risk.resilienceScore ?? 0.55;
  const backupFragility: SimulationContext["derived"]["backupFragility"] =
    resilience >= 0.72
      ? "low"
      : resilience >= 0.48
        ? "moderate"
        : "high";

  return {
    organizationId: graph.organizationId,
    analysis,
    graph,
    derived: {
      orgNodeId: graph.nodes.some((n) => n.id === orgNodeId) ? orgNodeId : null,
      identitySystemId: findSystem(graph, "identity_email"),
      erpSystemId: findSystem(graph, "erp"),
      customerFacingSystemId: findSystem(graph, "customer_facing_apps"),
      dataPlatformId: findSystem(graph, "data_platform"),
      financeSystemId: findSystem(graph, "finance_systems"),
      userNodes,
      vendorNodes,
      workflowNodes,
      privilegedNode,
      weakIdentityPosture,
      backupFragility,
    },
  };
}

export function contextFromExposureFlags(ctx: SimulationContext): {
  highVendorConcentration: boolean;
  privilegedStress: "low" | "moderate" | "high";
} {
  return {
    highVendorConcentration: ctx.analysis.exposure.highVendorConcentration,
    privilegedStress: ctx.analysis.exposure.privilegedAccessRisk,
  };
}
