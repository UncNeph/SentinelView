import "server-only";

import {
  SCENARIO_DEPTH_MODERATE_MAX,
  SCENARIO_DEPTH_TIGHT_MAX,
  propagationHopBand,
} from "@/services/operational-benchmarking/rubric";

import type { OrganizationalRiskAnalysis } from "@/services/risk-engine/analyze-organization";
import type { PropagationDepthBand, ScenarioDepthAggregate } from "@/types/operational-benchmarking";
import type { SimulationRunResult } from "@/types/simulation";

const LABELS: Record<ReturnType<typeof propagationHopBand>, { label: string; rationale: string }> = {
  tight: {
    label: "Tight hop envelope",
    rationale:
      "Modeled dependency reach uses a smaller hop ceiling in this slice — propagation is structurally contained relative to wider envelopes in the rubric.",
  },
  moderate: {
    label: "Moderate hop envelope",
    rationale:
      "Hop ceiling sits in the middle internal band — propagation can still widen materially under stress templates.",
  },
  extended: {
    label: "Extended hop envelope",
    rationale:
      "Hop ceiling is at the wide end of the internal rubric — read propagation exposure and scenario depth together.",
  },
};

export function buildPropagationDepthBand(
  analysis: OrganizationalRiskAnalysis,
): PropagationDepthBand {
  const hops = analysis.propagation.maxDependencyHops;
  const id = propagationHopBand(hops);
  const meta = LABELS[id];
  return {
    id,
    label: meta.label,
    maxDependencyHops: hops,
    rationale: meta.rationale,
    sources: ["benchmark:propagation_depth:graph_prep", `maxDependencyHops=${hops}`],
  };
}

export function buildScenarioDepthAggregate(
  results: readonly SimulationRunResult[],
): ScenarioDepthAggregate {
  if (results.length === 0) {
    return {
      meanMaxDepth: null,
      maxObservedDepth: null,
      band: "unknown",
      rationale: "No completed scenario runs — scenario depth aggregate is unavailable.",
      sources: ["benchmark:scenario_depth:no_runs"],
    };
  }
  const depths = results.map((r) => r.operationalPropagation.maxDepth);
  const mean = depths.reduce((a, b) => a + b, 0) / depths.length;
  const meanRounded = Math.round(mean * 10) / 10;
  const maxObserved = Math.max(...depths);
  const band =
    meanRounded <= SCENARIO_DEPTH_TIGHT_MAX
      ? "tight"
      : meanRounded <= SCENARIO_DEPTH_MODERATE_MAX
        ? "moderate"
        : "extended";

  const meta = LABELS[band];
  return {
    meanMaxDepth: meanRounded,
    maxObservedDepth: maxObserved,
    band,
    rationale: `${meta.rationale} Suite mean max depth ${meanRounded}, observed max ${maxObserved}.`,
    sources: ["benchmark:scenario_depth:aggregate", `runs=${results.length}`],
  };
}
