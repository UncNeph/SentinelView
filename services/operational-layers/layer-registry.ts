import type { OperationalLayerId, OperationalLayerRegistryEntry } from "@/types/operational-layers";

const OPERATIONAL_LAYER_REGISTRY_UNSORTED: OperationalLayerRegistryEntry[] = [
  {
    id: "dependency",
    label: "Dependency layer",
    description: "Structural depends_on, access, and impact relationships that move operational strain.",
    preparedRiskSignalIds: [
      "dependency_concentration",
      "propagation_exposure",
      "structural_chokepoints",
    ],
  },
  {
    id: "identity",
    label: "Identity layer",
    description: "Workforce access, privileged paths, and identity backbone dependencies.",
    preparedRiskSignalIds: ["privileged_access_concentration", "propagation_exposure"],
  },
  {
    id: "vendor",
    label: "Vendor layer",
    description: "External provider concentration and shared recovery calendars.",
    preparedRiskSignalIds: ["vendor_reliance", "dependency_concentration"],
  },
  {
    id: "workflow",
    label: "Workflow layer",
    description: "Hand-offs and revenue or service delivery chains.",
    preparedRiskSignalIds: ["workflow_fragility", "propagation_exposure"],
  },
  {
    id: "recovery",
    label: "Recovery layer",
    description: "Restore sequencing, backup proof, and recovery complexity on critical systems.",
    preparedRiskSignalIds: ["recovery_confidence", "resilience_posture"],
  },
  {
    id: "communication",
    label: "Communication layer",
    description: "Leadership, workforce, and external coordination surfaces.",
    preparedRiskSignalIds: ["operational_redundancy", "workflow_fragility", "structural_chokepoints"],
  },
  {
    id: "compliance",
    label: "Compliance layer",
    description: "Obligations and control interlocks that add assurance workload during stress.",
    preparedRiskSignalIds: ["compliance_amplification", "resilience_posture"],
  },
  {
    id: "operational_concentration",
    label: "Operational concentration layer",
    description: "Blast radius and hub concentration that synchronize failure modes.",
    preparedRiskSignalIds: [
      "dependency_concentration",
      "vendor_reliance",
      "privileged_access_concentration",
      "structural_chokepoints",
    ],
  },
];

export const OPERATIONAL_LAYER_REGISTRY: readonly OperationalLayerRegistryEntry[] = [
  ...OPERATIONAL_LAYER_REGISTRY_UNSORTED,
].sort((a, b) => a.id.localeCompare(b.id));

const byId = new Map<OperationalLayerId, OperationalLayerRegistryEntry>(
  OPERATIONAL_LAYER_REGISTRY.map((e) => [e.id, e]),
);

export function getOperationalLayerRegistryEntry(
  id: OperationalLayerId,
): OperationalLayerRegistryEntry | undefined {
  return byId.get(id);
}
