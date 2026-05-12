import { compareResilienceSnapshots } from "@/services/comparative-resilience/compare-snapshots";

import type { ResilienceComparableSnapshot } from "@/types/comparative-resilience";
import type { PreparedRiskSubcategoryId } from "@/types/prepared-risk-index";
import { PREPARED_RISK_WEIGHTS_VERSION } from "@/types/prepared-risk-index";

const SUBCAT_IDS: PreparedRiskSubcategoryId[] = [
  "dependency_concentration",
  "propagation_exposure",
  "privileged_access_concentration",
  "recovery_confidence",
  "workflow_fragility",
  "vendor_reliance",
  "operational_redundancy",
  "resilience_posture",
  "compliance_amplification",
  "structural_chokepoints",
];

function zeroSubcats(): Record<PreparedRiskSubcategoryId, number> {
  const o = {} as Record<PreparedRiskSubcategoryId, number>;
  for (const id of SUBCAT_IDS) o[id] = 0;
  return o;
}

/** Minimal valid snapshot for comparative engine smoke tests. */
export function buildMinimalComparableSnapshot(
  organizationId: string,
  subjectLabel: string,
): ResilienceComparableSnapshot {
  const raw = zeroSubcats();
  raw.propagation_exposure = 22;
  raw.dependency_concentration = 18;
  const weighted = { ...raw };
  const scenarios = [
    {
      scenarioId: "phishing-compromise" as const,
      title: "Phishing-led credential compromise",
      category: "security" as const,
      blastRadius: 41,
      strainIndex: 2,
      affectedCount: 5,
      propagationMaxDepth: 3,
      recoveryImpact: 2,
      operationsImpact: 3,
    },
  ];
  return {
    schemaVersion: "1",
    subject: {
      kind: "organization",
      id: organizationId,
      label: subjectLabel,
      capturedAt: "2026-05-01T12:00:00.000Z",
    },
    organizationId,
    scoring: {
      organizationalRiskIndex: 44,
      preparedRiskOverall: 44,
      weightsVersion: "2",
      preparedRiskWeightsVersion: PREPARED_RISK_WEIGHTS_VERSION,
      subcategoryRaws: raw,
      subcategoryWeighted: weighted,
    },
    exposure: {
      vendorNodes: 1,
      criticalSystemArchetypes: 0,
      supportingSystemArchetypes: 5,
      highVendorConcentration: false,
      dependencyHubs: [],
      privilegedAccessRisk: "low",
      compliancePressure: "unknown",
      frameworkCount: 0,
    },
    propagation: { maxDependencyHops: 6 },
    graphShape: { nodeCount: 12, edgeCount: 7 },
    simulationAggregate: {
      runCount: 1,
      meanBlastRadius: 41,
      meanStrainIndex: 2,
      meanRecoveryImpact: 2,
      meanOperationsImpact: 3,
    },
    scenarios,
  };
}

export function assertSnapshotsWouldBeRejectedByTenantGate(args: {
  sessionOrgId: string;
  baselineOrgId: string;
  currentOrgId: string;
}): boolean {
  const { sessionOrgId, baselineOrgId, currentOrgId } = args;
  return baselineOrgId !== sessionOrgId || currentOrgId !== sessionOrgId;
}
