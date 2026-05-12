import type { GraphNodeId } from "@/types/risk-graph";
import type { ScenarioTemplateId } from "@/types/simulation";

/**
 * Ordered phases for executive playback — operational stress, not threat choreography.
 */
export type SimulationPlaybackPhaseId =
  | "origin"
  | "expansion"
  | "strain_accumulation"
  | "dependency_escalation"
  | "resilience_dampening"
  | "blast_radius"
  | "leadership_coordination"
  | "recovery_stabilization";

export type SimulationPlaybackMetrics = {
  /** Nodes in cumulative propagation scope for this frame */
  cumulativeNodeCount: number;
  /** 0–5 strain index (may ramp toward final) */
  strainIndex: number;
  /** 0–100 blast score (may ramp toward final) */
  blastScore: number;
  /** Whether modeled dampening was active in the run */
  dampeningObserved: boolean;
  /** Count of amplification factors in the explainability bundle */
  amplificationFactorCount: number;
};

export type SimulationPlaybackFrame = {
  stepIndex: number;
  phase: SimulationPlaybackPhaseId;
  title: string;
  subtitle: string;
  /** Short, deterministic lines — what changed and why */
  transitions: readonly string[];
  /** Graph highlight set for this moment (capped upstream) */
  highlightNodeIds: readonly GraphNodeId[];
  metrics: SimulationPlaybackMetrics;
};

export type SimulationPlaybackTimeline = {
  schemaVersion: "1";
  scenarioId: ScenarioTemplateId;
  scenarioTitle: string;
  /** One-line orientation for executives */
  executiveBrief: string;
  frames: readonly SimulationPlaybackFrame[];
  /** Final values for reference bars */
  terminalStrainIndex: number;
  terminalBlastScore: number;
  terminalNodeCount: number;
};
