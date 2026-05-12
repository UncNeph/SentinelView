/**
 * Deterministic trust & credibility copy — operational modeling transparency.
 * Wording is fixed in code; pages may interpolate bounded facts only (dates, counts, versions).
 */

import type { TrustGraphScoringFacts } from "@/types/trust-credibility";

export type TrustTransparencySection = {
  id:
    | "assumptions"
    | "boundaries"
    | "disclaimers"
    | "scope"
    | "simulation"
    | "methodology"
    | "scoring"
    | "references";
  title: string;
  lead: string;
  bullets: readonly string[] | ((facts: TrustGraphScoringFacts) => readonly string[]);
};

const ASSUMPTIONS: TrustTransparencySection = {
  id: "assumptions",
  title: "Explainable assumptions",
  lead: "SentinelView reasons about the organization you modeled in profiling and asset relationships — not about unmodeled suppliers, people, or processes.",
  bullets: [
    "Dependency and access edges in the graph stand in for how work actually flows; absent edges mean the engine does not assume connectivity.",
    "Scenario templates describe credible operational stress patterns; applicability gates skip a template when required graph elements are missing.",
    "Weakness and observation rules fire on thresholds applied to the same snapshot — they do not learn from past incidents unless you capture them in structured memory.",
  ],
};

const BOUNDARIES: TrustTransparencySection = {
  id: "boundaries",
  title: "Interpretation boundaries",
  lead: "Scores and narratives summarize structural posture and dependency-weighted strain from the modeled slice — they are not forecasts of whether an event will occur.",
  bullets: [
    "Blast and strain indices are bounded, reproducible rollups from the propagation engine on the current graph slice.",
    "Prepared index dimensions use fixed, versioned weights so leadership can compare runs over time without hidden retuning.",
    "Where the graph is thin, outputs narrow automatically: skipped scenarios and shorter rationales are an honesty signal, not a defect.",
  ],
};

const DISCLAIMERS: TrustTransparencySection = {
  id: "disclaimers",
  title: "Modeled conditions",
  lead: "Outputs are conditional on what was captured when the graph was built. They should be read beside executive judgment and local facts.",
  bullets: [
    "No output should be read as legal assurance, insurance coverage, or certification of controls.",
    "Vendor, identity, and recovery language reflects modeled posture — validate material relationships outside the tool when stakes are high.",
    "Simulations illustrate propagation mechanics under template assumptions; they do not estimate dollar loss or incident probability.",
  ],
};

const SCOPE: TrustTransparencySection = {
  id: "scope",
  title: "Operational scope",
  lead: "SentinelView interprets dependency reach, concentration signals, resilience dampening, and scenario-linked remediation ordering on the portfolio you modeled.",
  bullets: [
    "In scope: structural choke points, vendor concentration signals, privilege and backup posture hooks encoded in rules, and template-driven scenario traces.",
    "Out of scope: live telemetry, threat actor attribution, fine-grained IAM reviews, and anything not represented as nodes and edges in this workspace.",
  ],
};

const SIMULATION: TrustTransparencySection = {
  id: "simulation",
  title: "Simulation assumptions",
  lead: "Each scenario combines a fixed template with your graph: seeds, hop limits, and applicability narratives are all inspectable.",
  bullets: [
    "Propagation follows operational edge families (for example dependency and access) within engine hop caps — not adversarial pathfinding.",
    "Resilience dampening reflects modeled controls and template modifiers when gates pass; missing controls are visible in explainability, not silently imputed.",
    "Executive summaries compose from the same deterministic fields you can export for governance review.",
  ],
};

const METHODOLOGY: TrustTransparencySection = {
  id: "methodology",
  title: "Deterministic methodology",
  lead: "Engines are template- and rule-based; the same inputs produce the same outputs for audit and regression.",
  bullets: [
    "Prepared Risk Index sub-scores aggregate documented dimensions with versioned weights stored in code.",
    "Operational propagation transfers strain along edges using deterministic transfer rules and explainable amplification families.",
    "Narrative and observation text is assembled from engine fragments — there is no separate generative model interpreting your graph in this product path.",
  ],
};

const SCORING: TrustTransparencySection = {
  id: "scoring",
  title: "Resilience & index transparency",
  lead: "Higher prepared index values mean more modeled structural exposure relative to the matrix for that weights version — not a worse “security grade” in isolation.",
  bullets: [
    "Redundancy and resilience dimensions are inverted into consistent “gap stress” so all sub-scores read on the same 0–100 raw band before weighting.",
    "Weighted contributions are additive parts of the portfolio index; drill-downs list each line’s contribution, raw score, and weight.",
    "Simulation blast scores sit on a 0–100 band derived from propagation outcomes and documented template biases when present.",
  ],
};

const REFERENCES: TrustTransparencySection = {
  id: "references",
  title: "Operational context for this snapshot",
  lead: "Use these anchors when judging how much weight to place on a number.",
  bullets: (facts) => {
    const simLine =
      facts.simulationRunCount != null
        ? `Scenario suite: ${facts.simulationRunCount} completed run(s) from a ${facts.simulationTemplateCatalogSize}-template catalog on this graph.`
        : `Scenario catalog: ${facts.simulationTemplateCatalogSize} deterministic templates; runs depend on graph applicability.`;
    return [
      `Graph generated ${new Date(facts.graphGeneratedAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })} — ${facts.nodeCount} elements, ${facts.edgeCount} relationships in model scope.`,
      `Propagation prep uses up to ${facts.maxDependencyHops} hops on configured dependency families for reachability and strain.`,
      `Portfolio composite ${facts.organizationalRiskIndex}/100 (scoring prep weights v${facts.scoringWeightsVersion}); Prepared Risk Index matrix v${facts.preparedIndexWeightsVersion}.`,
      simLine,
    ];
  },
};

export const TRUST_TRANSPARENCY_SECTIONS: readonly TrustTransparencySection[] = [
  ASSUMPTIONS,
  BOUNDARIES,
  DISCLAIMERS,
  SCOPE,
  SIMULATION,
  METHODOLOGY,
  SCORING,
  REFERENCES,
];

export function resolveSectionBullets(
  section: TrustTransparencySection,
  facts: TrustGraphScoringFacts,
): readonly string[] {
  return typeof section.bullets === "function" ? section.bullets(facts) : section.bullets;
}
