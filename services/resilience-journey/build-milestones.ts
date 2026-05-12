import "server-only";

import type { OrganizationalRiskAnalysis } from "@/services/risk-engine/analyze-organization";
import type { ResilienceMilestone } from "@/types/resilience-journey";
import type { SimulationRunResult } from "@/types/simulation";

export function buildResilienceMilestones(
  analysis: OrganizationalRiskAnalysis,
  simulations: readonly SimulationRunResult[],
): ResilienceMilestone[] {
  const pr = analysis.scores.preparedRiskIndex;
  const dep = pr.subcategories.find((s) => s.id === "dependency_concentration")!;
  const prop = pr.subcategories.find((s) => s.id === "propagation_exposure")!;
  const rec = pr.subcategories.find((s) => s.id === "recovery_confidence")!;
  const ven = pr.subcategories.find((s) => s.id === "vendor_reliance")!;

  const graphOk = analysis.graph.nodes.length >= 3;
  const simsOk = simulations.length > 0;

  const list: ResilienceMilestone[] = [
    {
      id: "graph_modeled",
      title: "Operational graph baselined",
      achieved: graphOk,
      rationale: graphOk
        ? `Model contains ${analysis.graph.nodes.length} nodes and ${analysis.graph.edges.length} edges — enough structure to interpret portfolio signals.`
        : "Graph is too sparse to treat downstream journey signals as stable — expand profiling and dependencies first.",
      sources: ["risk_graph:shape"],
    },
    {
      id: "exposure_classified",
      title: "Exposure snapshot classified",
      achieved: true,
      rationale: `Vendor concentration flag: ${analysis.exposure.highVendorConcentration ? "high" : "not high"}; privileged access risk: ${analysis.exposure.privilegedAccessRisk}; dependency hubs: ${analysis.exposure.dependencyHubs.length}.`,
      sources: ["exposure:snapshot"],
    },
    {
      id: "suite_exercised",
      title: "Scenario suite exercised on the graph",
      achieved: simsOk,
      rationale: simsOk
        ? `${simulations.length} deterministic scenario runs available — journey strain and blast aggregates are grounded in simulations.`
        : "No completed scenario runs — stabilization narratives lack scenario-backed strain and blast context.",
      sources: ["simulation:run_count"],
    },
    {
      id: "propagation_not_acute",
      title: "Propagation exposure outside acute band",
      achieved: prop.rawScore < 72,
      rationale: `Propagation exposure raw ${prop.rawScore}/100 — acute band starts at 72.`,
      sources: ["prepared_risk_index:propagation_exposure"],
    },
    {
      id: "concentration_pair_managed",
      title: "Dependency and vendor concentration jointly moderated",
      achieved: dep.rawScore < 60 && ven.rawScore < 60,
      rationale: `Dependency concentration raw ${dep.rawScore}; vendor reliance raw ${ven.rawScore}.`,
      sources: ["prepared_risk_index:dependency_concentration", "prepared_risk_index:vendor_reliance"],
    },
    {
      id: "recovery_gap_easing",
      title: "Recovery confidence gap easing",
      achieved: rec.rawScore < 58,
      rationale: `Recovery confidence gap raw ${rec.rawScore}/100 — elevated band begins at 58.`,
      sources: ["prepared_risk_index:recovery_confidence"],
    },
  ];

  return list;
}
