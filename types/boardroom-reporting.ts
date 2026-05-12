/**
 * Boardroom reporting — executive-oriented resilience briefings.
 * Tone: operational intelligence, steady framing; not SOC-style or generative consulting.
 */

export type BoardroomReportSchemaVersion = "1";

export type BoardroomStabilizationPriority = {
  rank: number;
  title: string;
  line: string;
};

export type BoardroomPropagationStageRow = {
  title: string;
  depth: number;
  nodeCount: number;
  fragilityHint: number;
};

export type BoardroomBriefingPayload = {
  schemaVersion: BoardroomReportSchemaVersion;
  generatedAt: string;
  organizationId: string;
  organizationName: string;
  /** Opening posture — 2–4 short paragraphs or bullets */
  postureSnapshot: readonly string[];
  /** Concentration and dependency framing */
  structuralConcentration: readonly string[];
  /** Trajectory / self-history when available */
  resilienceTrajectory: readonly string[];
  /** Scenario-level disruption read (concise) */
  modeledDisruptionExposure: readonly string[];
  stabilizationPriorities: readonly BoardroomStabilizationPriority[];
  recoveryConfidence: readonly string[];
  propagationOverview: readonly BoardroomPropagationStageRow[];
  resilienceJourneySummary: readonly string[];
  remediationPrioritizationLines: readonly string[];
  strategicRecommendations: readonly string[];
};

export type BoardroomReportDocument = {
  schemaVersion: BoardroomReportSchemaVersion;
  markdown: string;
  generatedAt: string;
  organizationId: string;
  organizationName: string;
};
