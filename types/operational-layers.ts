import type { PreparedRiskSubcategoryId } from "@/types/prepared-risk-index";
import type { GraphNodeId } from "@/types/risk-graph";

export const OPERATIONAL_LAYER_IDS = [
  "dependency",
  "identity",
  "vendor",
  "workflow",
  "recovery",
  "communication",
  "compliance",
  "operational_concentration",
] as const;

export type OperationalLayerId = (typeof OPERATIONAL_LAYER_IDS)[number];

/** Declarative wiring: PRI subcategories that inform each operational lens */
export type OperationalLayerRegistryEntry = {
  id: OperationalLayerId;
  label: string;
  /** How this layer participates in structural modeling */
  description: string;
  preparedRiskSignalIds: readonly PreparedRiskSubcategoryId[];
};

export type OperationalLayerPortfolioSlice = {
  layerId: OperationalLayerId;
  label: string;
  /** Nodes structurally attributed to this layer */
  nodeIds: readonly GraphNodeId[];
  /** Count of graph edges whose hop classification includes this layer */
  edgeParticipationCount: number;
  /** Sum of weighted PRI contributions from linked subcategories */
  signalMass: number;
  /** Deterministic observations for leadership scan */
  observations: readonly string[];
  /** How resilience / offsets read through this layer */
  resilienceInterpretation: readonly string[];
};

export type OperationalLayerPortfolioAnalysis = {
  schemaVersion: "1";
  layers: readonly OperationalLayerPortfolioSlice[];
  /** Portfolio-wide cross-layer coupling note (structural, not telemetry) */
  crossLayerSummary: string;
};

export type OperationalLayerPropagationSlice = {
  layerId: OperationalLayerId;
  label: string;
  /** Fractional strain mass attributed to this layer (sum across layers ≈ scenario strain budget) */
  aggregateStrain: number;
  affectedNodeCount: number;
  /** PRI signal mass snapshot (same mapping as portfolio — for explainability) */
  signalMass: number;
  explanatoryLines: readonly string[];
  resilienceInterpretation: readonly string[];
};

export type OperationalLayerPropagationAnalysis = {
  schemaVersion: "1";
  byLayer: readonly OperationalLayerPropagationSlice[];
  /** Dominant operational lenses for this scenario run */
  dominantLayerIds: readonly OperationalLayerId[];
  /** Deterministic description of cross-layer amplification during propagation */
  crossLayerPropagationSummary: string;
};
