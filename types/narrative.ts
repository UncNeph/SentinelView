import type { SimulationOperationalIntelligence } from "@/types/explainability";
import type { ImpactDimension, SimulationRunResult } from "@/types/simulation";

/**
 * Structured executive-facing copy derived deterministically from simulation outputs.
 * Wording is template-based — not generative — to preserve tone and trust.
 */

export type ImpactExplanation = {
  dimension: ImpactDimension;
  label: string;
  /** Calm, business-readable explanation */
  explanation: string;
};

export type SimulationNarrative = {
  scenarioId: SimulationRunResult["scenarioId"];
  title: string;
  category: SimulationRunResult["category"];
  /** Single-line orientation for leadership */
  headline: string;
  /** What the simulation assumes occurred (plain language) */
  whatHappened: string[];
  /** Why leadership should care in operational terms */
  whyItMatters: string;
  /** What strains or pauses operationally */
  whatBreaks: string[];
  /** Ordered priorities — ties to remediation titles */
  whatToPrioritize: Array<{
    title: string;
    guidance: string;
  }>;
  impactExplanations: ImpactExplanation[];
  /** Template-composed operational intelligence — deterministic synthesis for leadership */
  operationalIntelligence: SimulationOperationalIntelligence;
};

export type RemediationNarrative = {
  rank: number;
  title: string;
  /** Short “so what” for executives */
  whyThisMatters: string;
  /** Concrete next step without alarm */
  recommendedAction: string;
  categoryLabel: string;
};

export type ExecutiveBriefing = {
  organizationName: string;
  generatedAt: string;
  /** Opening line — steady, professional */
  postureSummary: string;
  /** 2–4 bullets — highest signal */
  priorityThemes: string[];
  /** One paragraph on resilience posture */
  resilienceNote: string;
  /** Gentle orientation to next steps */
  suggestedMoves: string[];
};

export type ExecutiveReportDocument = {
  schemaVersion: "1";
  markdown: string;
  generatedAt: string;
  organizationId: string;
  organizationName: string;
  simulationCount: number;
};
