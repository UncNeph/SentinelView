import type { OperationalLayerPropagationAnalysis } from "@/types/operational-layers";
import type { GraphEdgeKind, GraphNodeId } from "@/types/risk-graph";

export type PropagationRuleKind =
  | "dependency_amplification"
  | "concentration_escalation"
  | "resilience_dampening"
  | "coordination_load"
  | "recovery_fragility"
  | "workflow_bottleneck";

/**
 * Deterministic, auditable factor application along the graph.
 * `factor` is multiplicative (1 = neutral, &lt;1 dampens, &gt;1 amplifies).
 */
export type PropagationFactorEvent = {
  ruleId: string;
  ruleKind: PropagationRuleKind;
  nodeId: GraphNodeId;
  edgeId?: string;
  label: string;
  factor: number;
};

export type OperationalStrainByNode = Record<
  GraphNodeId,
  {
    minDepth: number;
    /** 0–5 bounded operational strain at this node */
    strain: number;
    /** Peak strain contributed along paths originating from each seed */
    peakBySeed: Record<GraphNodeId, number>;
  }
>;

export type TraversedEdgeFootprint = {
  edgeId: string;
  kind: GraphEdgeKind;
  source: GraphNodeId;
  target: GraphNodeId;
  /** How often this edge relaxed strain in the weighted expansion */
  traversalCount: number;
  /** Representative transfer coefficient for this edge (0–1 baseline × scenario adjustments) */
  meanTransfer: number;
};

export type OperationalPropagationExplanation = {
  origin: {
    seedNodeIds: GraphNodeId[];
    summary: string;
  };
  whyPropagationWidened: string[];
  amplification: PropagationFactorEvent[];
  dampening: PropagationFactorEvent[];
  finalBlastRationale: string;
};

export type OperationalPropagationResult = {
  schemaVersion: "1";
  maxDepth: number;
  affectedNodeIds: GraphNodeId[];
  strainByNode: OperationalStrainByNode;
  edgeFootprints: TraversedEdgeFootprint[];
  /** Volume-weighted 0–5 strain index across affected nodes */
  operationalStrainIndex: number;
  /** Aligns with `BlastRadiusEstimate` — kept inline to avoid circular type imports */
  blastRadius: {
    score: number;
    affectedCount: number;
    summary: string;
  };
  explanation: OperationalPropagationExplanation;
  /** Layered strain accounting + cross-layer coupling (organizational lenses) */
  operationalLayerAnalysis: OperationalLayerPropagationAnalysis;
};
