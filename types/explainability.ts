/**
 * Structured operational intelligence — all strings are template-composed from
 * deterministic engine outputs; no generative or probabilistic language.
 */

import type { OperationalObservationBundle } from "@/types/operational-observations";

/** Calm, bounded propagation reasoning for leadership scan */
export type PropagationExplainability = {
  /** One line orienting the reader to dependency-based spread */
  framing: string;
  /** Ordered rationale lines (origin → widening → mechanics) */
  rationaleLines: string[];
  /** Dependency and concentration amplifiers in operational terms */
  amplificationLines: string[];
  /** How modeled resilience trimmed spread */
  resilienceLines: string[];
  /** Why the blast score landed where it did */
  blastJustification: string;
};

/** Preparedness index — scoring justification for executives */
export type PreparednessExplainability = {
  /** Single paragraph: what the index measures and how to read it */
  indexFraming: string;
  /** Top weighted contributors in plain language */
  contributorSummaries: string[];
  /** Amplification drivers (from engine narratives, normalized) */
  exposureAmplifiers: string[];
  /** Offsets that lowered the composite */
  resilienceOffsets: string[];
  /** Scan-line observations */
  operationalObservations: string[];
};

/** Graph posture without simulation-specific chain */
export type StructuralReasoningBrief = {
  /** One paragraph on modeled shape: vendors, hubs, privilege, compliance */
  summary: string;
  /** 3–6 short bullets for scan */
  observations: string[];
};

/** Full simulation-side explainability bundle */
export type SimulationOperationalIntelligence = {
  schemaVersion: "1";
  /** 2–3 sentences: scenario outcome in strategic operational terms */
  leadershipSummary: string;
  structuralNote: string;
  propagation: PropagationExplainability;
  preparednessContext: string;
  /** Blast + strain index tied to dependency model */
  scoringJustification: string;
  /** Weakness hooks if present */
  gapSignals: string[];
};

/** Organization-level synthesis (optional simulations for themes) */
export type OrganizationOperationalIntelligence = {
  schemaVersion: "1";
  structural: StructuralReasoningBrief;
  preparedness: PreparednessExplainability;
  /** When simulations are supplied, short cross-scenario lines */
  simulationThemes?: string[];
  /**
   * Rules-based operational observations (thresholds + PRI + graph + optional simulations).
   * Each item lists citeable `sources` — not LLM commentary.
   */
  observationEngine: OperationalObservationBundle;
};
