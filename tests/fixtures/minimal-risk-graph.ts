import {
  assetNodeId,
  organizationNodeId,
  privilegedPostureNodeId,
  systemArchetypeNodeId,
  userNodeId,
  vendorNodeId,
  workflowNodeId,
} from "@/services/risk-graph/node-ids";

import type { GraphEdge, GraphNode, OrganizationalRiskGraph } from "@/types/risk-graph";

const ARCHETYPE_WORKFLOW: Record<string, string> = {
  erp: "revenue-delivery",
  identity_email: "identity-access",
  customer_facing_apps: "customer-operations",
  data_platform: "data-insight",
  finance_systems: "finance-close",
};

const SYSTEM_KEYS = [
  "identity_email",
  "erp",
  "customer_facing_apps",
  "data_platform",
  "finance_systems",
] as const;

/**
 * Compact deterministic graph for engine smoke tests (no Supabase).
 * `organizationId` is the tenant key; `userId` isolates user-node identity across tenants when needed.
 */
export function buildMinimalDeterministicGraph(
  organizationId: string,
  userId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
): OrganizationalRiskGraph {
  const orgNode = organizationNodeId(organizationId);
  const user = userNodeId(userId);

  const systemRisk = {
    operationalCriticality: 0.65,
    blastRadius: 0.45,
    exploitability: 0.45,
    resilienceScore: 0.5,
    recoveryComplexity: 0.5,
    redundancyLevel: 0.5,
    complianceExposure: 0.4,
  };

  const nodes: GraphNode[] = [
    {
      id: orgNode,
      kind: "organization",
      label: "Smoke Org",
      metadata: {},
      risk: {
        operationalCriticality: 1,
        complianceExposure: 0.45,
        blastRadius: 0.55,
        exploitability: 0.4,
        resilienceScore: 0.55,
        recoveryComplexity: 0.5,
        redundancyLevel: 0.45,
      },
    },
    {
      id: user,
      kind: "user",
      label: "Operator",
      metadata: { role: "staff" },
      risk: {
        exploitability: 0.62,
        operationalCriticality: 0.55,
        blastRadius: 0.35,
        resilienceScore: 0.45,
      },
    },
    ...SYSTEM_KEYS.map(
      (key): GraphNode => ({
        id: systemArchetypeNodeId(key),
        kind: "system",
        label: key.replaceAll("_", " "),
        metadata: { archetype: key, criticality: "supporting" },
        risk: { ...systemRisk },
      }),
    ),
    ...SYSTEM_KEYS.map(
      (key): GraphNode => ({
        id: workflowNodeId(ARCHETYPE_WORKFLOW[key]!),
        kind: "workflow",
        label: ARCHETYPE_WORKFLOW[key]!.replaceAll("-", " "),
        metadata: { archetype: key },
        risk: { operationalCriticality: 0.65, blastRadius: 0.45 },
      }),
    ),
    {
      id: vendorNodeId("contoso"),
      kind: "vendor",
      label: "Contoso",
      metadata: {},
      risk: { blastRadius: 0.35, operationalCriticality: 0.4 },
    },
    {
      id: privilegedPostureNodeId("it"),
      kind: "privileged_access",
      label: "IT privileged posture",
      metadata: { model: "pam_or_equivalent" },
      risk: { exploitability: 0.45, blastRadius: 0.4 },
    },
    {
      id: assetNodeId("endpoint-1"),
      kind: "asset",
      label: "Managed endpoint",
      metadata: { class: "endpoint" },
      risk: { operationalCriticality: 0.5, blastRadius: 0.35 },
    },
  ];

  const edges: GraphEdge[] = [
    {
      id: "edge:member",
      kind: "member_of",
      source: user,
      target: orgNode,
      metadata: {},
    },
    {
      id: "edge:user-identity",
      kind: "depends_on",
      source: user,
      target: systemArchetypeNodeId("identity_email"),
      metadata: {},
    },
    {
      id: "edge:user-asset",
      kind: "accesses",
      source: user,
      target: assetNodeId("endpoint-1"),
      metadata: {},
    },
    {
      id: "edge:asset-erp",
      kind: "depends_on",
      source: assetNodeId("endpoint-1"),
      target: systemArchetypeNodeId("erp"),
      metadata: {},
    },
    {
      id: "edge:erp-finance",
      kind: "connected_to",
      source: systemArchetypeNodeId("erp"),
      target: systemArchetypeNodeId("finance_systems"),
      metadata: {},
    },
    {
      id: "edge:vendor-erp",
      kind: "depends_on",
      source: vendorNodeId("contoso"),
      target: systemArchetypeNodeId("erp"),
      metadata: {},
    },
    {
      id: "edge:priv-org",
      kind: "member_of",
      source: privilegedPostureNodeId("it"),
      target: orgNode,
      metadata: {},
    },
  ];

  return {
    version: 1,
    organizationId,
    generatedAt: "2026-05-01T12:00:00.000Z",
    nodes,
    edges,
  };
}
