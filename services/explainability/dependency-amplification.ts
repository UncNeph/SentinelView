import { normalizeOperationalText, uniqueStrings } from "@/services/explainability/text";

import type { PropagationFactorEvent, PropagationRuleKind } from "@/types/operational-propagation";

const RULE_FRAMING: Record<PropagationRuleKind, string> = {
  dependency_amplification: "Operational criticality along this path increased transferred load.",
  concentration_escalation: "Shared concentration raised the effective scope of disruption.",
  resilience_dampening: "Modeled resilience attributes absorbed part of the transferred load.",
  coordination_load: "Coordination overhead increased where privileged or shared access paths overlap.",
  recovery_fragility: "Recovery sequencing complexity extended the modeled operational pause.",
  workflow_bottleneck: "Inbound dependencies converged on a workflow choke point.",
};

/**
 * Leadership-readable lines from propagation factor events — uses engine labels, adds calm framing.
 */
export function explainDependencyAmplifications(
  factors: readonly PropagationFactorEvent[],
): string[] {
  const lines: string[] = [];
  const sorted = [...factors].sort(
    (a, b) => b.factor - a.factor || a.ruleId.localeCompare(b.ruleId),
  );
  for (const f of sorted.slice(0, 8)) {
    const base = RULE_FRAMING[f.ruleKind] ?? "Structural relationship increased modeled strain transfer.";
    const detail = normalizeOperationalText(f.label);
    lines.push(detail ? `${base} ${detail}` : base);
  }
  return uniqueStrings(lines, 8);
}
