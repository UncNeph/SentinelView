import type { GraphNodeKind } from "@/types/risk-graph";

/** Logical bundle of relationships — not a graph DB partition */
export type RelationshipClusterInsight = {
  id: string;
  title: string;
  description: string;
  edgeCount: number;
  /** 0–100 relative emphasis among clusters */
  heat: number;
};

export type OperationalPathwayLane = {
  id: string;
  title: string;
  description: string;
  edgeCount: number;
};

export type ConnectedEntityInsight = {
  id: string;
  label: string;
  kind: GraphNodeKind;
  connectionCount: number;
  inboundDependencyEdges: number;
  /** 0–100 preparatory score */
  nodeScore: number;
  /** 0–100 blended emphasis for UI */
  pressureIndex: number;
};

export type CascadeExposureHighlight = {
  id: string;
  label: string;
  kind: GraphNodeKind;
  /** Distinct nodes reachable within propagation window */
  downstreamTouchpoints: number;
  summary: string;
};

export type GraphRelationshipInsights = {
  generatedAt: string;
  clusters: RelationshipClusterInsight[];
  pathways: OperationalPathwayLane[];
  relationshipMix: Array<{ kind: string; label: string; count: number }>;
  topConnected: ConnectedEntityInsight[];
  cascadeHighlights: CascadeExposureHighlight[];
  concentrationCallouts: string[];
  dependencyPressureSummary: string;
  insightBullets: string[];
  /** Compact reference counts for “inventory” without dominating the page */
  inventoryByKind: Record<string, number>;
};
