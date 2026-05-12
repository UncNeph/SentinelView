import type { SimulationContext } from "@/services/simulation-engine/context";

import type { WeaknessSignal } from "@/types/simulation";

function sortWeaknesses(list: WeaknessSignal[]): WeaknessSignal[] {
  return [...list].sort((a, b) => {
    if (b.severity !== a.severity) return b.severity - a.severity;
    return a.key.localeCompare(b.key);
  });
}

/**
 * Deterministic weakness tagging from the risk graph + profiling-derived signals.
 */
export function identifyWeaknesses(ctx: SimulationContext): WeaknessSignal[] {
  const out: WeaknessSignal[] = [];
  const { graph, derived, analysis } = ctx;

  const weakUsers = derived.userNodes.filter(
    (u) => (u.risk.exploitability ?? 0) >= 0.55,
  );
  if (weakUsers.length > 0) {
    out.push({
      id: `weakness:mfa:${graph.organizationId}`,
      key: "weak_mfa_surface",
      severity: weakUsers.length >= 3 ? 4 : 3,
      title: "Inconsistent or limited MFA coverage for workforce access",
      detail:
        "User access paths show elevated credential susceptibility relative to hardened baselines.",
      relatedNodeIds: weakUsers.map((u) => u.id),
      operationalLayerIds: ["identity", "communication", "operational_concentration"],
    });
  }

  if (derived.backupFragility !== "low") {
    out.push({
      id: `weakness:backup:${graph.organizationId}`,
      key: "backup_and_recovery_fragility",
      severity: derived.backupFragility === "high" ? 5 : 3,
      title: "Backup and recovery practice is not yet a proven operational backstop",
      detail:
        "Restoration discipline is directionally weaker, lengthening outage windows if data or systems are impacted.",
      relatedNodeIds: derived.orgNodeId ? [derived.orgNodeId] : [],
      operationalLayerIds: ["recovery", "dependency", "communication"],
    });
  }

  if (analysis.exposure.highVendorConcentration || analysis.exposure.vendorNodes >= 4) {
    out.push({
      id: `weakness:vendor:${graph.organizationId}`,
      key: "vendor_concentration",
      severity: analysis.exposure.highVendorConcentration ? 4 : 3,
      title: "Operational load concentrates on a small set of external providers",
      detail:
        "Vendor dependencies create shared failure modes across revenue, identity, and service delivery.",
      relatedNodeIds: derived.vendorNodes.slice(0, 8).map((v) => v.id),
      operationalLayerIds: ["vendor", "operational_concentration", "workflow"],
    });
  }

  if (
    derived.privilegedNode &&
    (String(derived.privilegedNode.metadata.model ?? "") === "shared_admin" ||
      String(derived.privilegedNode.metadata.model ?? "") === "unsure")
  ) {
    out.push({
      id: `weakness:priv:${graph.organizationId}`,
      key: "privileged_access_hygiene",
      severity: 4,
      title: "Privileged access is difficult to trace or overly shared",
      detail:
        "Elevated access paths are harder to govern, increasing blast radius if credentials are misused.",
      relatedNodeIds: [derived.privilegedNode.id],
      operationalLayerIds: ["identity", "operational_concentration", "compliance"],
    });
  }

  if (analysis.exposure.criticalSystemArchetypes === 0 && derived.workflowNodes.length === 0) {
    out.push({
      id: `weakness:visibility:${graph.organizationId}`,
      key: "limited_system_visibility",
      severity: 2,
      title: "Limited modeled critical systems for dependency testing",
      detail:
        "Without archetyped systems, cascades must rely on generic organizational assumptions.",
      relatedNodeIds: derived.orgNodeId ? [derived.orgNodeId] : [],
      operationalLayerIds: ["dependency", "workflow", "recovery"],
    });
  }

  return sortWeaknesses(out);
}

export function weaknessesMatching(
  weaknesses: readonly WeaknessSignal[],
  keys: readonly string[],
): WeaknessSignal[] {
  const set = new Set(keys);
  return weaknesses.filter((w) => set.has(w.key));
}
