/**
 * Remediation prioritization — deterministic modeled stabilization, not predictive AI.
 */

import type { GraphNodeId } from "@/types/risk-graph";
import type { RemediationCategory, ScenarioTemplateId } from "@/types/simulation";

/** Structural work changes graph posture; procedural work improves process without modeled topology shift */
export type RemediationLeverageClass = "structural" | "hybrid" | "procedural";

/**
 * Ordinal modeled relief (0–5 each) — relative indicators for ranking, not measured outcomes.
 */
export type RemediationModeledGainEstimate = {
  concentrationRelief: number;
  propagationDampening: number;
  strainReduction: number;
  recoveryConfidenceLift: number;
  dependencyDiversification: number;
  sources: readonly string[];
};

export type RemediationPrioritizationEntry = {
  rank: number;
  title: string;
  rationale: string;
  category: RemediationCategory;
  leverageClass: RemediationLeverageClass;
  /** From simulation template ranking before engine enrichment */
  basePriorityScore: number;
  /** Deterministic composite for final ordering */
  compositeScore: number;
  modeledGains: RemediationModeledGainEstimate;
  explainability: {
    lines: readonly string[];
    structuralSignals: readonly string[];
  };
  targetNodeIds: readonly GraphNodeId[];
  contributingScenarioIds: readonly ScenarioTemplateId[];
};

export type RemediationPrioritizationBundle = {
  schemaVersion: "1";
  generatedAt: string;
  organizationId: string;
  entries: readonly RemediationPrioritizationEntry[];
  /** One paragraph — operational framing */
  portfolioNarrative: string;
  methodologyNote: string;
};
