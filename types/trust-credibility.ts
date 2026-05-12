/**
 * Runtime facts for trust & transparency copy — assembled on the server from analysis + suite.
 * No probabilistic or “AI confidence” fields.
 */
export type TrustGraphScoringFacts = {
  graphGeneratedAt: string;
  nodeCount: number;
  edgeCount: number;
  /** Scoring prep / composite pipeline version */
  scoringWeightsVersion: string;
  /** Prepared Risk Index matrix version (documented category weights) */
  preparedIndexWeightsVersion: string;
  organizationalRiskIndex: number;
  maxDependencyHops: number;
  /** Distinct scenarios that produced results in this view */
  simulationRunCount?: number;
  /** Built-in scenario templates in the engine catalog */
  simulationTemplateCatalogSize: number;
};
