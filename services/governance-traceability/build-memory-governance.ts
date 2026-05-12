import "server-only";

import type {
  HistoricalExecutionReference,
  SimulationAuditHistoryEntry,
} from "@/types/governance-traceability";
import type { OrganizationMemoryEntryRow } from "@/types/organizational-memory";

const HISTORY_LIMIT = 30;

function mean(values: readonly number[]): number | null {
  if (values.length === 0) return null;
  return Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10;
}

export function buildHistoricalReferencesFromMemory(
  entries: readonly OrganizationMemoryEntryRow[],
): HistoricalExecutionReference[] {
  return entries.slice(0, HISTORY_LIMIT).map((e) => ({
    kind: "organization_memory_capture" as const,
    entryId: e.id,
    capturedAt: e.captured_at,
    triggerKind: e.trigger_kind,
    label: e.label,
    preparedRiskIndexAtCapture: e.payload.executiveDigest?.preparedRiskIndex ?? null,
    simulationRunCount: e.payload.simulationSummaries.length,
  }));
}

export function buildAuditHistoryFromMemory(
  entries: readonly OrganizationMemoryEntryRow[],
): SimulationAuditHistoryEntry[] {
  return entries.slice(0, HISTORY_LIMIT).map((e) => {
    const sims = e.payload.simulationSummaries;
    const blasts = sims.map((s) => s.blastScore);
    const strains = sims.map((s) => s.strainIndex);
    return {
      capturedAt: e.captured_at,
      source: "organization_memory" as const,
      entryId: e.id,
      triggerKind: e.trigger_kind,
      label: e.label,
      completedSimulations: sims.length,
      skippedTemplates: 0,
      meanBlastScore: mean(blasts),
      meanStrainIndex: mean(strains),
    };
  });
}
