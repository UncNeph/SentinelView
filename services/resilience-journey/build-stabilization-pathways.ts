import "server-only";

import type { OrganizationalRiskAnalysis } from "@/services/risk-engine/analyze-organization";
import type { StabilizationPathway } from "@/types/resilience-journey";

function readinessFrom(
  achievedHigh: boolean,
  achievedMid: boolean,
): "not_started" | "in_progress" | "strengthened" {
  if (achievedHigh) return "strengthened";
  if (achievedMid) return "in_progress";
  return "not_started";
}

export function buildStabilizationPathways(
  analysis: OrganizationalRiskAnalysis,
): StabilizationPathway[] {
  const pr = analysis.scores.preparedRiskIndex;
  const prop = pr.subcategories.find((s) => s.id === "propagation_exposure")!;
  const dep = pr.subcategories.find((s) => s.id === "dependency_concentration")!;
  const ven = pr.subcategories.find((s) => s.id === "vendor_reliance")!;
  const rec = pr.subcategories.find((s) => s.id === "recovery_confidence")!;
  const hubs = analysis.exposure.dependencyHubs.length;

  return [
    {
      id: "cascade_containment",
      title: "Cascade containment pathway",
      operationalFraming:
        "Reduce modeled operational strain reach before hardening individual assets — sequencing matters when propagation exposure is wide.",
      readiness: readinessFrom(prop.rawScore < 52, prop.rawScore < 65),
      steps: [
        {
          order: 1,
          action: "Review dependency hubs and parallel paths feeding the widest hop envelope.",
          sourceRef: `exposure:dependency_hubs=${hubs};propagation_prep:max_hops=${analysis.propagation.maxDependencyHops}`,
        },
        {
          order: 2,
          action: "Pair redundancy work with chokepoint relief where workflow fragility is co-elevated.",
          sourceRef: "prepared_risk_index:workflow_fragility+propagation_exposure",
        },
        {
          order: 3,
          action: "Re-run the suite after graph edits to confirm blast and strain aggregates moved, not only local scores.",
          sourceRef: "simulation:aggregate_compare",
        },
      ],
      sources: ["prepared_risk_index:propagation_exposure", "risk_graph:topology"],
    },
    {
      id: "load_and_vendor_consolidation",
      title: "Load and third-party consolidation pathway",
      operationalFraming:
        "Shared hubs and vendor calendars concentrate operational load — this pathway targets modeled concentration before adding new vendor surface.",
      readiness: readinessFrom(
        dep.rawScore < 55 && ven.rawScore < 55,
        dep.rawScore < 65 || ven.rawScore < 65,
      ),
      steps: [
        {
          order: 1,
          action: "Inventory inbound fan-in on modeled hubs against the dependency concentration signal.",
          sourceRef: `prepared_risk_index:dependency_concentration=${dep.rawScore}`,
        },
        {
          order: 2,
          action: "Treat high vendor concentration in exposure as a sequencing flag for diversification and runbook buffering work.",
          sourceRef: `exposure:high_vendor_concentration=${analysis.exposure.highVendorConcentration}`,
        },
        {
          order: 3,
          action: "Validate privileged access concentration does not amplify the same hubs — read jointly with identity signals.",
          sourceRef: "prepared_risk_index:privileged_access_concentration",
        },
      ],
      sources: ["prepared_risk_index:vendor_reliance", "exposure:vendor"],
    },
    {
      id: "recovery_assurance",
      title: "Recovery assurance pathway",
      operationalFraming:
        "Close the modeled recovery-confidence gap so operational pauses are not extended by restore sequencing uncertainty.",
      readiness: readinessFrom(rec.rawScore < 50, rec.rawScore < 62),
      steps: [
        {
          order: 1,
          action: "Align restore drills and evidence to the recovery confidence dimension in the prepared index.",
          sourceRef: `prepared_risk_index:recovery_confidence=${rec.rawScore}`,
        },
        {
          order: 2,
          action: "Where compliance amplification is elevated, sequence assurance work so it does not stack atop delivery drag.",
          sourceRef: "prepared_risk_index:compliance_amplification",
        },
        {
          order: 3,
          action: "Capture an organizational memory snapshot after meaningful recovery-model edits to evidence progression.",
          sourceRef: "organizational_memory:capture",
        },
      ],
      sources: ["prepared_risk_index:recovery_confidence", "prepared_risk_index:compliance_amplification"],
    },
  ];
}
