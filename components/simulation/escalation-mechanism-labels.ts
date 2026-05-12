import type { EscalationMechanism } from "@/types/simulation";

/** Business-readable operational phase — not tactic taxonomy */
export const OPERATIONAL_PHASE_BY_MECHANISM: Record<
  EscalationMechanism,
  { label: string; hint: string }
> = {
  credential_compromise: {
    label: "Initial access stress",
    hint: "Credentials or entry paths absorb early friction.",
  },
  lateral_movement: {
    label: "Impact spread",
    hint: "Disruption moves across connected work areas.",
  },
  privilege_abuse: {
    label: "Expanded operational scope",
    hint: "Broader authority widens what can be affected.",
  },
  data_impact: {
    label: "Records & assurance load",
    hint: "Data handling and obligations draw attention and time.",
  },
  service_degradation: {
    label: "System & delivery strain",
    hint: "Customer-facing or internal services slow or reroute.",
  },
  vendor_dependency: {
    label: "External dependency channel",
    hint: "Third parties extend timelines and coordination needs.",
  },
  recovery_stress: {
    label: "Recovery pressure",
    hint: "Restore and validate work competes with ongoing delivery.",
  },
  governance_gap: {
    label: "Leadership & coordination load",
    hint: "Decision queues and governance absorb leadership cycles.",
  },
};
