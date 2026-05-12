import "server-only";

import type { ResilienceTrendPositioning } from "@/types/operational-benchmarking";
import type { OrganizationMemoryEntryRow } from "@/types/organizational-memory";

/**
 * Positions current PRI only against this organization's captured memory series.
 * No external cohort — insufficient captures yields null percentile.
 */
export function buildResilienceTrendPositioning(
  currentPri: number,
  memoryEntriesChronological: readonly OrganizationMemoryEntryRow[],
): ResilienceTrendPositioning {
  const historical = memoryEntriesChronological.map(
    (e) => e.payload.resilienceSnapshot.scoring.organizationalRiskIndex,
  );
  const historicalPriSeries = [...historical];
  const captureCount = historical.length;

  if (captureCount < 2) {
    return {
      shareOfCapturesWherePriExceededCurrent: null,
      captureCount,
      historicalPriSeries,
      currentPri,
      interpretation: [
        "At least two organizational memory captures are required to position the current index against your own historical series.",
        "Record captures after meaningful graph or profiling changes — this share is computed only from your stored snapshots.",
      ],
      sources: ["benchmark:trend:insufficient_captures", `captures=${captureCount}`],
    };
  }

  const exceeded = historical.filter((pri) => pri > currentPri).length;
  const shareOfCapturesWherePriExceededCurrent = Math.round((exceeded / captureCount) * 100);

  const lines: string[] = [];
  lines.push(
    `Current organizational risk index ${currentPri}/100 is compared only to ${captureCount} prior capture(s) from organizational memory (not peers).`,
  );
  lines.push(
    `Among those captures, ${exceeded} had a strictly higher (worse) PRI — ${shareOfCapturesWherePriExceededCurrent}% of your own history reads worse than today (lower is better).`,
  );
  if (shareOfCapturesWherePriExceededCurrent >= 66) {
    lines.push(
      "Versus your own captures, the current modeled posture is comparatively favorable — most stored snapshots carried higher portfolio index.",
    );
  } else if (shareOfCapturesWherePriExceededCurrent <= 33) {
    lines.push(
      "Versus your own captures, the current modeled posture is comparatively stressed — a majority of stored snapshots carried lower portfolio index.",
    );
  } else {
    lines.push(
      "Versus your own captures, the current modeled posture sits in a mixed band — pair with explicit compare segments when narrating change.",
    );
  }

  return {
    shareOfCapturesWherePriExceededCurrent,
    captureCount,
    historicalPriSeries,
    currentPri,
    interpretation: lines,
    sources: ["organizational_memory:pri_series", "benchmark:trend:self_history_only"],
  };
}
