import "server-only";

import { summarizeOrganizationMemoryTrends } from "@/services/organizational-memory/memory-trends";

import type { ResilienceTrendInterpretation } from "@/types/resilience-journey";
import type { OrganizationMemoryEntryRow } from "@/types/organizational-memory";

export function buildResilienceTrendInterpretation(
  memoryEntriesRecentFirst: readonly OrganizationMemoryEntryRow[],
): ResilienceTrendInterpretation {
  const trend = summarizeOrganizationMemoryTrends(memoryEntriesRecentFirst, 14);

  return {
    summaryLines: trend.executiveLines,
    windowCaptureCount: trend.windowEntries,
    indexImprovedSteps: trend.indexImprovedCount,
    indexRegressedSteps: trend.indexRegressedCount,
    sources: trend.sources,
  };
}
