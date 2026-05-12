/**
 * SentinelView executive intelligence — deterministic leadership briefing
 * synthesized from graph state, PRI, simulations, and rules-based observations.
 * All strings are template-composed; every bullet carries citeable `sources`.
 */

import type { OrganizationOperationalIntelligence } from "@/types/explainability";

/** Single explainable line for board-style scanning */
export type ExecutiveCitedLine = {
  id: string;
  text: string;
  /** Citeable engine fields, e.g. `pri:recovery_confidence:raw=42`, `exposure:dependencyHubs=3` */
  sources: readonly string[];
};

export type ExecutivePriorityRecommendation = {
  rank: number;
  kind: "remediation" | "operational_observation" | "portfolio_signal";
  title: string;
  detail: string;
  sources: readonly string[];
};

export type ExecutiveSimulationLine = {
  scenarioId: string;
  title: string;
  oneLine: string;
  sources: readonly string[];
};

/**
 * Unified operational resilience briefing — ten leadership-facing slices.
 * Consume in UI, exports, or APIs; derive legacy `ExecutiveBriefing` from this shape.
 */
export type ExecutiveIntelligenceBriefing = {
  schemaVersion: "1";
  generatedAt: string;
  organizationId: string;
  organizationName: string;
  preparedRiskIndex: number;

  /** 1. Portfolio-level opening read */
  executiveSummary: {
    headline: string;
    supportingLines: readonly string[];
    sources: readonly string[];
  };

  /** 2. How modeled posture reads against the composite index */
  operationalPosture: {
    statement: string;
    sources: readonly string[];
  };

  /** 3. Concentration — vendors, hubs, privilege, compliance load */
  concentrationObservations: readonly ExecutiveCitedLine[];

  /** 4. What trims vs amplifies exposure in the PRI narrative */
  resilienceOrientation: {
    statement: string;
    offsetHighlights: readonly string[];
    sources: readonly string[];
  };

  /** 5. Coordination and queue pressure — graph + simulation strain */
  coordinationStrainIndicators: readonly ExecutiveCitedLine[];

  /** 6. Recovery planning confidence — PRI sub-index + modeled scenario recovery dimension */
  recoveryConfidenceIndicators: readonly ExecutiveCitedLine[];

  /** Scenario-ordered scan lines for dashboards (blast-ranked) */
  scenarioPriorityThemes: readonly string[];

  /** 7. Cross-scenario synthesis */
  simulationSynthesis: {
    overview: string;
    perScenario: readonly ExecutiveSimulationLine[];
    sources: readonly string[];
  };

  /** 8. Ordered actions — remediations first, then high-signal observations */
  priorityRecommendations: readonly ExecutivePriorityRecommendation[];

  /** 9. Structural / modeled weakness readout */
  structuralWeaknessInterpretation: readonly ExecutiveCitedLine[];

  /** 10. Stabilization framing — calm sequencing for leadership */
  operationalStabilizationFraming: {
    framing: string;
    nextSteps: readonly string[];
    sources: readonly string[];
  };

  /** Drill-down bundle reused by exports and explainability surfaces */
  organizationIntelligence: OrganizationOperationalIntelligence;
};
