import type { GraphNodeId, GraphNodeKind } from "@/types/risk-graph";
import type {
  EscalationMechanism,
  ImpactDimension,
  RemediationCategory,
  ScenarioTemplateId,
} from "@/types/simulation";

/** Serializable payload for operational risk visualizations (no Maps). */
export type DependencyEdgeMix = {
  kind: string;
  label: string;
  count: number;
};

export type DependencyHubViz = {
  /** Graph node id when available — enables scenario-linked highlighting */
  nodeId: GraphNodeId;
  label: string;
  inboundDependsOn: number;
};

export type PropagationStageViz = {
  depth: number;
  title: string;
  nodeCount: number;
  sampleLabels: string[];
  /** 0–100 coarse fragility hint for this ring (concentration of high node scores) */
  fragilityHint: number;
};

export type OperationalZoneId =
  | "delivery"
  | "ecosystem"
  | "access"
  | "assurance"
  | "anchor";

export type OperationalZoneViz = {
  id: OperationalZoneId;
  title: string;
  description: string;
  nodeCount: number;
  avgRiskScore: number;
  maxRiskScore: number;
};

export type ScenarioVizSnapshot = {
  scenarioId: ScenarioTemplateId;
  title: string;
  category: string;
  blastScore: number;
  blastSummary: string;
  affectedTotal: number;
  affectedByKind: Record<string, number>;
  cascadeNarrative: string[];
  escalation: Array<{
    order: number;
    title: string;
    narrative: string;
    mechanism: EscalationMechanism;
  }>;
  impact: Record<ImpactDimension, number>;
  remediations: Array<{
    rank: number;
    title: string;
    category: RemediationCategory;
    priorityScore: number;
  }>;
};

export type OperationalRiskVizPayload = {
  generatedAt: string;
  organizationalRiskIndex: number;
  dependencyEdges: DependencyEdgeMix[];
  hubs: DependencyHubViz[];
  propagationStages: PropagationStageViz[];
  zones: OperationalZoneViz[];
  hubCount: number;
  maxPropagationHops: number;
};
