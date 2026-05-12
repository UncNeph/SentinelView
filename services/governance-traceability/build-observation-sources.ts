import "server-only";

import type { OperationalObservationSource } from "@/types/governance-traceability";
import type { PreparedRiskIndexResult } from "@/types/prepared-risk-index";

export function buildOperationalObservationSources(
  prepared: PreparedRiskIndexResult,
): OperationalObservationSource[] {
  const out: OperationalObservationSource[] = [];

  for (const sub of prepared.subcategories) {
    for (const text of sub.observations) {
      out.push({
        text,
        lineage: { kind: "prepared_subcategory_observation", subcategoryId: sub.id },
      });
    }
  }

  for (const text of prepared.amplificationNarratives) {
    out.push({
      text,
      lineage: { kind: "prepared_portfolio_line", reference: "amplificationNarratives" },
    });
  }
  for (const text of prepared.resilienceOffsets) {
    out.push({
      text,
      lineage: { kind: "prepared_portfolio_line", reference: "resilienceOffsets" },
    });
  }
  for (const text of prepared.operationalObservations) {
    out.push({
      text,
      lineage: { kind: "prepared_portfolio_scan", reference: "operationalObservations" },
    });
  }

  return out;
}
