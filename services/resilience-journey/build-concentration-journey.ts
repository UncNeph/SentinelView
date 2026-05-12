import "server-only";

import type { OrganizationalRiskAnalysis } from "@/services/risk-engine/analyze-organization";
import type { ConcentrationJourneyWaypoint } from "@/types/resilience-journey";

export function buildConcentrationJourney(
  analysis: OrganizationalRiskAnalysis,
): ConcentrationJourneyWaypoint[] {
  const { exposure } = analysis;
  const dep = analysis.scores.preparedRiskIndex.subcategories.find(
    (s) => s.id === "dependency_concentration",
  )!;

  const vendorPosture: ConcentrationJourneyWaypoint["posture"] = exposure.highVendorConcentration
    ? "tightening_needed"
    : exposure.vendorNodes > 4
      ? "watch"
      : "acceptable";

  const hubPosture: ConcentrationJourneyWaypoint["posture"] =
    exposure.dependencyHubs.length >= 5
      ? "tightening_needed"
      : exposure.dependencyHubs.length >= 2
        ? "watch"
        : "acceptable";

  const privPosture: ConcentrationJourneyWaypoint["posture"] =
    exposure.privilegedAccessRisk === "high"
      ? "tightening_needed"
      : exposure.privilegedAccessRisk === "moderate"
        ? "watch"
        : "acceptable";

  return [
    {
      order: 1,
      label: "Vendor surface footprint",
      metric: "Modeled vendor nodes",
      valueDisplay: String(exposure.vendorNodes),
      posture: vendorPosture,
      sources: ["exposure:vendorNodes", "exposure:highVendorConcentration"],
    },
    {
      order: 2,
      label: "Dependency hub load",
      metric: "Hubs with modeled inbound concentration",
      valueDisplay: String(exposure.dependencyHubs.length),
      posture: hubPosture,
      sources: ["exposure:dependencyHubs", "prepared_risk_index:dependency_concentration"],
    },
    {
      order: 3,
      label: "Portfolio dependency stress",
      metric: "Prepared dependency concentration raw",
      valueDisplay: `${dep.rawScore}/100`,
      posture:
        dep.rawScore >= 72 ? "tightening_needed" : dep.rawScore >= 58 ? "watch" : "acceptable",
      sources: ["prepared_risk_index:dependency_concentration"],
    },
    {
      order: 4,
      label: "Privileged access leverage",
      metric: "Exposure-classified privileged risk",
      valueDisplay: exposure.privilegedAccessRisk,
      posture: privPosture,
      sources: ["exposure:privilegedAccessRisk"],
    },
  ];
}
