import type { OrganizationMemoryEntryRow } from "@/types/organizational-memory";
import type { ScenarioTemplateId } from "@/types/simulation";

export type ScenarioEvolutionPoint = {
  memoryEntryId: string;
  capturedAt: string;
  blastScore: number;
  strainIndex: number;
  affectedCount: number;
};

/**
 * Per-scenario time series across memory captures (ascending time).
 */
export function buildScenarioEvolutionHistory(
  entriesAscending: readonly OrganizationMemoryEntryRow[],
): Partial<Record<ScenarioTemplateId, ScenarioEvolutionPoint[]>> {
  const out: Partial<Record<ScenarioTemplateId, ScenarioEvolutionPoint[]>> = {};
  for (const entry of entriesAscending) {
    for (const s of entry.payload.simulationSummaries) {
      const pt: ScenarioEvolutionPoint = {
        memoryEntryId: entry.id,
        capturedAt: entry.captured_at,
        blastScore: s.blastScore,
        strainIndex: s.strainIndex,
        affectedCount: s.propagationAffectedCount,
      };
      const arr = out[s.scenarioId] ?? [];
      arr.push(pt);
      out[s.scenarioId] = arr;
    }
  }
  for (const k of Object.keys(out) as ScenarioTemplateId[]) {
    const arr = out[k];
    if (arr) {
      arr.sort((a, b) => a.capturedAt.localeCompare(b.capturedAt));
    }
  }
  return out;
}
