import "server-only";

import { bandFromRawScore } from "@/services/resilience-journey/constants";

import type { OrganizationalRiskAnalysis } from "@/services/risk-engine/analyze-organization";
import type { OperationalMaturityDimension } from "@/types/resilience-journey";
import type { SimulationRunResult } from "@/types/simulation";

const LABELS: Record<OperationalMaturityDimension["id"], string> = {
  organizational_risk_index: "Organizational risk index (portfolio)",
  dependency_concentration: "Dependency concentration",
  propagation_exposure: "Propagation exposure",
  recovery_confidence: "Recovery confidence gap",
  vendor_reliance: "Vendor reliance",
  privileged_access_concentration: "Privileged access concentration",
  structural_chokepoints: "Structural chokepoints",
  workflow_fragility: "Workflow fragility",
  operational_redundancy: "Operational redundancy gap",
  resilience_posture: "Resilience posture gap",
  compliance_amplification: "Compliance amplification",
  mean_scenario_blast: "Mean modeled scenario blast (suite)",
};

export function buildOperationalMaturityMap(
  analysis: OrganizationalRiskAnalysis,
  simulations: readonly SimulationRunResult[],
): OperationalMaturityDimension[] {
  const pr = analysis.scores.preparedRiskIndex;
  const byId = new Map(pr.subcategories.map((s) => [s.id, s]));

  const dims: OperationalMaturityDimension["id"][] = [
    "organizational_risk_index",
    "dependency_concentration",
    "propagation_exposure",
    "recovery_confidence",
    "vendor_reliance",
    "privileged_access_concentration",
    "mean_scenario_blast",
  ];

  const meanBlast =
    simulations.length === 0
      ? 0
      : Math.round(
          simulations.reduce((a, r) => a + r.blastRadius.score, 0) / simulations.length,
        );

  const out: OperationalMaturityDimension[] = [];

  for (const id of dims) {
    if (id === "organizational_risk_index") {
      const raw = analysis.scores.organizationalRiskIndex;
      out.push({
        id,
        label: LABELS[id],
        exposureSignal: raw,
        band: bandFromRawScore(raw),
        interpretation:
          raw >= 72
            ? "Portfolio exposure reads acute — prioritize the linked stabilization pathways before adding net-new initiatives."
            : raw >= 58
              ? "Portfolio exposure is elevated — sequencing work across concentration and recovery themes will matter most."
              : raw >= 45
                ? "Portfolio exposure is moderate — sustainment captures and narrow compares keep drift visible."
                : "Portfolio exposure sits in a controlled band for this model slice — keep instrumentation so changes do not go unseen.",
        sources: ["prepared_risk_index:overall", `pri=${raw}`],
      });
      continue;
    }
    if (id === "mean_scenario_blast") {
      const raw = meanBlast;
      out.push({
        id,
        label: LABELS[id],
        exposureSignal: raw,
        band: bandFromRawScore(raw),
        interpretation:
          simulations.length === 0
            ? "Scenario suite has not produced runs — blast aggregate is unavailable until simulations execute."
            : raw >= 72
              ? "Mean blast across scenarios is acute — scenario footprint is wide in aggregate."
              : raw >= 58
                ? "Mean blast is elevated — propagation and concentration pathways should be read together."
                : "Mean blast is within moderate or controlled bands for the current template set.",
        sources: [
          "simulation:aggregate:mean_blast",
          simulations.length ? `runs=${simulations.length}` : "runs=0",
        ],
      });
      continue;
    }

    const sub = byId.get(id);
    if (!sub) continue;
    const raw = sub.rawScore;
    out.push({
      id,
      label: LABELS[id],
      exposureSignal: raw,
      band: bandFromRawScore(raw),
      interpretation:
        raw >= 72
          ? `${sub.label} is driving acute exposure in the portfolio composite.`
          : raw >= 58
            ? `${sub.label} is elevated — treat as a primary theme in the active journey phase.`
            : raw >= 45
              ? `${sub.label} is moderate — monitor alongside adjacent dimensions when graph edits land.`
              : `${sub.label} reads controlled relative to other contributors in this slice.`,
      sources: [`prepared_risk_index:subcategory:${id}`, `raw=${raw}`, `w=${sub.weight}`],
    });
  }

  return out;
}
