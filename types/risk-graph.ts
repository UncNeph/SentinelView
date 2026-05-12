/**
 * Organizational risk graph — in-memory model aligned with SentinelView Intelligence System
 * (node/edge/risk-attribute vocabulary). Serialized as plain JSON for APIs and future simulations.
 */

import type { PreparedRiskIndexResult } from "@/types/prepared-risk-index";

export const GRAPH_NODE_KINDS = [
  "organization",
  "user",
  "asset",
  "system",
  "vendor",
  "control",
  "workflow",
  "privileged_access",
  "compliance_obligation",
  "external_entity",
] as const;

export type GraphNodeKind = (typeof GRAPH_NODE_KINDS)[number];

export const GRAPH_EDGE_KINDS = [
  "depends_on",
  "accesses",
  "protects",
  "managed_by",
  "member_of",
  "connected_to",
  "impacts",
  "monitored_by",
  "owns",
  "supports",
] as const;

export type GraphEdgeKind = (typeof GRAPH_EDGE_KINDS)[number];

/** Stable identifier used across edges (e.g. `org:uuid`, `asset:uuid`, `vendor:acme`). */
export type GraphNodeId = string;

export type RiskAttributeKey =
  | "exploitability"
  | "operationalCriticality"
  | "complianceExposure"
  | "blastRadius"
  | "resilienceScore"
  | "recoveryComplexity"
  | "dependencyDepth"
  | "redundancyLevel";

export type RiskAttributes = Partial<Record<RiskAttributeKey, number>>;

export type GraphNode = {
  id: GraphNodeId;
  kind: GraphNodeKind;
  label: string;
  /** Free-form deterministic metadata (types, roles, profiling keys, etc.) */
  metadata: Record<string, string | number | boolean | null>;
  risk: RiskAttributes;
};

export type GraphEdge = {
  id: string;
  kind: GraphEdgeKind;
  source: GraphNodeId;
  target: GraphNodeId;
  metadata: Record<string, string | number | boolean | null>;
};

export type OrganizationalRiskGraph = {
  version: 1;
  organizationId: string;
  generatedAt: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
};

export type OrganizationalExposureSnapshot = {
  vendorNodes: number;
  criticalSystemArchetypes: number;
  supportingSystemArchetypes: number;
  highVendorConcentration: boolean;
  dependencyHubs: GraphNodeId[];
  privilegedAccessRisk: "low" | "moderate" | "high";
  compliancePressure: "light" | "moderate" | "heavy" | "unknown";
  frameworkCount: number;
};

export type OrganizationalRiskScorePrep = {
  /** 0–100 deterministic composite for executive surfaces */
  organizationalRiskIndex: number;
  /** Transparent Prepared Risk Index breakdown (operational exposure; higher = less prepared) */
  preparedRiskIndex: PreparedRiskIndexResult;
  /** Per-node preparatory scores (0–100), keyed by graph node id */
  nodeScores: Record<GraphNodeId, number>;
  /** Bumps when the scoring pipeline version changes */
  weightsVersion: "1" | "2";
};

export type PropagationPrep = {
  /** Directed adjacency: source -> targets */
  forward: ReadonlyMap<GraphNodeId, readonly GraphNodeId[]>;
  /** Reverse adjacency: target -> sources */
  reverse: ReadonlyMap<GraphNodeId, readonly GraphNodeId[]>;
  /** hop-limited reachable sets per seed for `depends_on` + `connected_to` */
  dependencyReachability: ReadonlyMap<GraphNodeId, ReadonlySet<GraphNodeId>>;
  maxDependencyHops: number;
};
