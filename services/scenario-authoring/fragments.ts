import type { ScenarioDefinitionFragment } from "@/services/scenario-authoring/compose-scenario-definition";

/** Shared propagation author note for catalog scenarios */
export const fragmentStandardGraphPropagation: ScenarioDefinitionFragment = {
  propagation: {
    profile: "graph_dependency_propagation",
    summary:
      "Propagation follows modeled operational dependencies (depends_on, connectivity, access, impact edges) with hop limits — structural strain, not adversarial pathing.",
    engineHints: {
      depthNarrativeStyle: "standard",
      catalogLabel: "graph_dependency_standard",
    },
  },
};

export const fragmentDefaultBlastWeighting: ScenarioDefinitionFragment = {
  blastWeighting: {
    useEngineDefault: true,
    notes: [
      "Blast radius uses the shared propagation engine on scenario seeds — coverage, strain index, critical systems, and concentration posture combine deterministically.",
    ],
  },
};
