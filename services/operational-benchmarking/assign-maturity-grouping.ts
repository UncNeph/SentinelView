import "server-only";

import { PRI_ACUTE_MIN, PRI_ELEVATED_MIN, PRI_MODERATE_MIN } from "@/services/operational-benchmarking/rubric";

import type { OrganizationalRiskAnalysis } from "@/services/risk-engine/analyze-organization";
import type { OperationalMaturityGrouping } from "@/types/operational-benchmarking";

export function assignOperationalMaturityGrouping(
  analysis: OrganizationalRiskAnalysis,
): OperationalMaturityGrouping {
  const pri = analysis.scores.organizationalRiskIndex;

  if (pri >= PRI_ACUTE_MIN) {
    return {
      id: "establish",
      label: "Establish baseline control",
      rationale:
        "Portfolio index sits in the internal acute band — prioritize graph-backed stabilization and sequencing before broad program expansion.",
      organizationalRiskIndex: pri,
      sources: ["benchmark:maturity_grouping", `pri=${pri}`, `rubric>=${PRI_ACUTE_MIN}`],
    };
  }
  if (pri >= PRI_ELEVATED_MIN) {
    return {
      id: "stabilize",
      label: "Stabilize modeled exposure",
      rationale:
        "Portfolio index is elevated under the internal rubric — concentration, propagation, and recovery themes should be sequenced explicitly.",
      organizationalRiskIndex: pri,
      sources: ["benchmark:maturity_grouping", `pri=${pri}`, `rubric>=${PRI_ELEVATED_MIN}`],
    };
  }
  if (pri >= PRI_MODERATE_MIN) {
    return {
      id: "reinforce",
      label: "Reinforce operating discipline",
      rationale:
        "Portfolio index is in the moderate internal band — reinforcements and capture cadence keep drift visible before acute bands return.",
      organizationalRiskIndex: pri,
      sources: ["benchmark:maturity_grouping", `pri=${pri}`, `rubric>=${PRI_MODERATE_MIN}`],
    };
  }

  return {
    id: "sustain_internal_rubric",
    label: "Sustain within internal controlled band",
    rationale:
      "Portfolio index sits in the controlled portion of the SentinelView rubric for this slice — sustainment is about keeping instrumentation and compares honest as the graph evolves.",
    organizationalRiskIndex: pri,
    sources: ["benchmark:maturity_grouping", `pri=${pri}`, `rubric<${PRI_MODERATE_MIN}`],
  };
}
