import type { RemediationNarrative } from "@/types/narrative";
import type { RemediationPriority } from "@/types/simulation";

const CATEGORY_LABELS: Record<RemediationPriority["category"], string> = {
  identity: "Identity & access hygiene",
  resilience: "Resilience & recovery proof",
  vendor: "Vendor & dependency posture",
  access: "Privileged access discipline",
  governance: "Governance & operating rhythm",
};

function calmAction(rationale: string, category: RemediationPriority["category"]): string {
  const trimmed = rationale.replace(/\s+/g, " ").trim();
  const prefix =
    category === "governance"
      ? "Align leadership owners and publish a simple decision path"
      : category === "vendor"
        ? "Clarify contractual runbooks and escalation contacts"
        : category === "resilience"
          ? "Exercise restores with business approvers in the room"
          : category === "identity"
            ? "Tighten standards without blocking legitimate work"
            : "Reduce standing privilege and improve traceability";
  return `${prefix}: ${trimmed}`;
}

export function composeRemediationNarratives(
  items: readonly RemediationPriority[],
): RemediationNarrative[] {
  return items.map((item) => ({
    rank: item.rank,
    title: item.title,
    whyThisMatters:
      item.rationale.length > 220
        ? `${item.rationale.slice(0, 217)}…`
        : item.rationale,
    recommendedAction: calmAction(item.rationale, item.category),
    categoryLabel: CATEGORY_LABELS[item.category],
  }));
}
