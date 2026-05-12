import { compareResilienceSnapshots } from "@/services/comparative-resilience/compare-snapshots";
import { getOrganizationMemoryEntry } from "@/services/organizational-memory/get-memory-entry";

import type { ResilienceComparisonResult } from "@/types/comparative-resilience";

export async function compareOrganizationMemoryEntries(
  organizationId: string,
  baselineEntryId: string,
  currentEntryId: string,
): Promise<ResilienceComparisonResult | null> {
  const [a, b] = await Promise.all([
    getOrganizationMemoryEntry(organizationId, baselineEntryId),
    getOrganizationMemoryEntry(organizationId, currentEntryId),
  ]);
  if (!a || !b) return null;
  return compareResilienceSnapshots(a.payload.resilienceSnapshot, b.payload.resilienceSnapshot);
}
