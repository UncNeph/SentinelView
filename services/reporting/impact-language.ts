import type { ImpactDimension, OperationalImpactModel } from "@/types/simulation";

import type { ImpactExplanation } from "@/types/narrative";

function band(value: number): "low" | "moderate" | "elevated" | "high" {
  if (value < 1.5) return "low";
  if (value < 2.8) return "moderate";
  if (value < 3.9) return "elevated";
  return "high";
}

const COPY: Record<
  ImpactDimension,
  Record<ReturnType<typeof band>, string>
> = {
  operations: {
    low: "Day-to-day delivery rhythms stay largely intact; leadership attention stays on ordinary priorities.",
    moderate:
      "Teams absorb friction through longer queues, more handoffs, and slower decisions — capacity is redirected away from growth work.",
    elevated:
      "Multiple functions run in parallel workaround mode; coordination overhead becomes the limiting factor.",
    high:
      "Service delivery and internal handoffs are materially disrupted until stabilizing actions land.",
  },
  revenue: {
    low: "Revenue timing risk is limited — customers may notice small delays rather than hard stops.",
    moderate:
      "Order-to-cash and pipeline motion slow; planning numbers become sensitive to a short window of uncertainty.",
    elevated:
      "Cash timing and customer commitments need explicit executive attention to avoid compounding penalties.",
    high:
      "Revenue recognition or fulfillment can stall in ways that show up quickly in leadership reporting.",
  },
  compliance: {
    low: "Assurance obligations remain manageable with disciplined documentation during any incident.",
    moderate:
      "Evidence requests and control narratives require coordinated responses — not a crisis, but a calendar cost.",
    elevated:
      "Customer or regulator-facing assurance threads intensify; answers need to be crisp and consistent.",
    high:
      "Contractual or regulatory narratives become a parallel workstream until controls are credibly demonstrated.",
  },
  recovery: {
    low: "Restoration paths are credible; the organization can rehearse without major leadership disruption.",
    moderate:
      "Recovery consumes senior time and vendor coordination — timelines are sensitive to clarity of runbooks.",
    elevated:
      "Restore confidence is mixed; leadership should expect parallel rebuild discussions alongside recovery attempts.",
    high:
      "Recovery uncertainty extends the incident window and increases the cost of decisions under pressure.",
  },
};

const LABELS: Record<ImpactDimension, string> = {
  operations: "Operational tempo",
  revenue: "Revenue & customer commitments",
  compliance: "Assurance & compliance posture",
  recovery: "Recovery & continuity confidence",
};

export function explainOperationalImpacts(
  impact: OperationalImpactModel,
): ImpactExplanation[] {
  const dims: ImpactDimension[] = [
    "operations",
    "revenue",
    "compliance",
    "recovery",
  ];
  return dims.map((dimension) => ({
    dimension,
    label: LABELS[dimension],
    explanation: COPY[dimension][band(impact[dimension])],
  }));
}

export function formatImpactBand(value: number): string {
  const b = band(value);
  if (b === "low") return "Contained";
  if (b === "moderate") return "Noticeable";
  if (b === "elevated") return "Material";
  return "Significant";
}
