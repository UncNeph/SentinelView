import type {
  GraphNode,
  GraphNodeId,
  OrganizationalExposureSnapshot,
  OrganizationalRiskGraph,
} from "@/types/risk-graph";

function inDegreeDependsOn(graph: OrganizationalRiskGraph): Map<GraphNodeId, number> {
  const map = new Map<GraphNodeId, number>();
  for (const edge of graph.edges) {
    if (edge.kind !== "depends_on") continue;
    map.set(edge.target, (map.get(edge.target) ?? 0) + 1);
  }
  return map;
}

export function computeOrganizationalExposure(
  graph: OrganizationalRiskGraph,
): OrganizationalExposureSnapshot {
  const vendors = graph.nodes.filter((n) => n.kind === "vendor");
  const systems = graph.nodes.filter((n) => n.kind === "system");

  const criticalSystems = systems.filter(
    (s) => String(s.metadata.criticality ?? "") === "critical",
  );
  const supportingSystems = systems.filter(
    (s) => String(s.metadata.criticality ?? "") === "supporting",
  );

  const highVendorConcentration = vendors.some(
    (v) => (v.risk.blastRadius ?? 0) >= 0.75,
  );

  const dependsOnIn = inDegreeDependsOn(graph);
  const hubs = [...dependsOnIn.entries()]
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 5)
    .map(([id]) => id);

  const priv = graph.nodes.find((n) => n.kind === "privileged_access");
  let privilegedAccessRisk: OrganizationalExposureSnapshot["privilegedAccessRisk"] =
    "moderate";
  if (priv) {
    const model = String(priv.metadata.model ?? "");
    if (model === "shared_admin" || model === "unsure") {
      privilegedAccessRisk = "high";
    } else if (model === "pam_or_equivalent") {
      privilegedAccessRisk = "low";
    }
  }

  const complianceNodes = graph.nodes.filter((n) => n.kind === "compliance_obligation");
  let compliancePressure: OrganizationalExposureSnapshot["compliancePressure"] =
    "unknown";
  const pressures = complianceNodes
    .map((n) => String(n.metadata.pressure ?? ""))
    .filter(Boolean);
  if (pressures.includes("heavy")) compliancePressure = "heavy";
  else if (pressures.includes("moderate")) compliancePressure = "moderate";
  else if (pressures.includes("light")) compliancePressure = "light";

  return {
    vendorNodes: vendors.length,
    criticalSystemArchetypes: criticalSystems.length,
    supportingSystemArchetypes: supportingSystems.length,
    highVendorConcentration,
    dependencyHubs: hubs,
    privilegedAccessRisk,
    compliancePressure,
    frameworkCount: complianceNodes.length,
  };
}

export function summarizeNodesByKind(
  graph: OrganizationalRiskGraph,
): Record<GraphNode["kind"], number> {
  const summary: Record<GraphNode["kind"], number> = {
    organization: 0,
    user: 0,
    asset: 0,
    system: 0,
    vendor: 0,
    control: 0,
    workflow: 0,
    privileged_access: 0,
    compliance_obligation: 0,
    external_entity: 0,
  };
  for (const node of graph.nodes) {
    summary[node.kind] += 1;
  }
  return summary;
}
