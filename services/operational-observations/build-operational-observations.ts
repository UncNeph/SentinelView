import { buildObservationRuleContext } from "@/services/operational-observations/rule-context";
import { collectObservationCandidates } from "@/services/operational-observations/observation-rules";

import type { OrganizationalRiskAnalysis } from "@/services/risk-engine/analyze-organization";

import type { OperationalObservation, OperationalObservationBundle } from "@/types/operational-observations";
import type { SimulationRunResult } from "@/types/simulation";

const MAX_OBSERVATIONS = 14;

function dedupeByStatement(items: readonly OperationalObservation[]): OperationalObservation[] {
  const seen = new Set<string>();
  const out: OperationalObservation[] = [];
  for (const it of [...items].sort((a, b) => b.priority - a.priority || a.id.localeCompare(b.id))) {
    const key = it.statement.trim().toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(it);
  }
  return out;
}

/**
 * Rules-based operational observation bundle — graph, PRI, exposure, optional simulations.
 */
export function buildOperationalObservationBundle(
  analysis: OrganizationalRiskAnalysis,
  simulations?: readonly SimulationRunResult[],
): OperationalObservationBundle {
  const ctx = buildObservationRuleContext(analysis, simulations);
  const candidates = collectObservationCandidates(ctx);
  const deduped = dedupeByStatement(candidates);
  const observations = deduped.slice(0, MAX_OBSERVATIONS);
  return { schemaVersion: "1", observations };
}
