import { normalizeOperationalText, uniqueStrings } from "@/services/explainability/text";

import type { StructuralReasoningBrief } from "@/types/explainability";
import type { OrganizationalExposureSnapshot, OrganizationalRiskGraph } from "@/types/risk-graph";

export function composeStructuralReasoningBrief(
  graph: OrganizationalRiskGraph,
  exposure: OrganizationalExposureSnapshot,
): StructuralReasoningBrief {
  const nodes = graph.nodes.length;
  const edges = graph.edges.length;

  const summaryParts: string[] = [
    `The current model contains ${nodes} elements and ${edges} relationships.`,
  ];

  if (exposure.dependencyHubs.length > 0) {
    summaryParts.push(
      `${exposure.dependencyHubs.length} dependency hub${exposure.dependencyHubs.length === 1 ? "" : "s"} concentrate inbound operational links — work and verification tend to queue behind them.`,
    );
  } else {
    summaryParts.push("No strong dependency hubs were detected in this slice; fan-in may still grow as edges are added.");
  }

  if (exposure.highVendorConcentration) {
    summaryParts.push("Vendor concentration is elevated in the exposure snapshot — external calendars synchronize more teams.");
  } else {
    summaryParts.push("Vendor concentration is not flagged as acute relative to modeled blast attributes.");
  }

  summaryParts.push(
    `Privileged access is summarized as ${exposure.privilegedAccessRisk} concentration risk; compliance pressure reads as ${exposure.compliancePressure}.`,
  );

  const observations: string[] = [
    `${exposure.criticalSystemArchetypes} critical and ${exposure.supportingSystemArchetypes} supporting system archetypes are modeled.`,
    `${exposure.vendorNodes} vendor relationship${exposure.vendorNodes === 1 ? "" : "s"} appear in the graph.`,
    exposure.frameworkCount > 0
      ? `${exposure.frameworkCount} compliance obligation framework${exposure.frameworkCount === 1 ? "" : "s"} frame assurance load.`
      : "Compliance obligations are lightly modeled — assurance amplification may be understated until obligations are captured.",
  ];

  if (exposure.dependencyHubs.length > 0) {
    observations.push(
      "Structural reasoning: prioritize hub clarity (owners, failover paths) before expanding tool coverage.",
    );
  }

  return {
    summary: normalizeOperationalText(summaryParts.join(" ")),
    observations: uniqueStrings(observations, 6),
  };
}
