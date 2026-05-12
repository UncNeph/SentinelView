import { normalizeOperationalText } from "@/services/explainability/text";

import type { OrganizationMemoryEntryRow, OrganizationMemoryTrendSummary } from "@/types/organizational-memory";

/**
 * Summarizes recent captures (most recent first in input) over a bounded window.
 */
export function summarizeOrganizationMemoryTrends(
  entriesRecentFirst: readonly OrganizationMemoryEntryRow[],
  windowSize: number,
): OrganizationMemoryTrendSummary {
  const windowEntries = Math.min(Math.max(windowSize, 2), 120);
  const asc = [...entriesRecentFirst].slice(0, windowEntries).reverse();
  if (asc.length < 2) {
    return {
      windowEntries: asc.length,
      indexImprovedCount: 0,
      indexRegressedCount: 0,
      indexFlatCount: 0,
      meanBlastImprovedCount: 0,
      executiveLines: [
        "At least two memory captures are required for a trend read — record another capture after a meaningful graph or profiling change.",
      ],
      sources: ["memory:trends:insufficient_data"],
    };
  }

  let indexImproved = 0;
  let indexRegressed = 0;
  let indexFlat = 0;
  let blastImproved = 0;

  for (let i = 1; i < asc.length; i += 1) {
    const a = asc[i - 1]!.payload.resilienceSnapshot.scoring.organizationalRiskIndex;
    const b = asc[i]!.payload.resilienceSnapshot.scoring.organizationalRiskIndex;
    if (b < a) indexImproved += 1;
    else if (b > a) indexRegressed += 1;
    else indexFlat += 1;

    const ba = asc[i - 1]!.payload.resilienceSnapshot.simulationAggregate.meanBlastRadius;
    const bb = asc[i]!.payload.resilienceSnapshot.simulationAggregate.meanBlastRadius;
    if (bb < ba) blastImproved += 1;
  }

  const first = asc[0]!.payload.resilienceSnapshot.scoring.organizationalRiskIndex;
  const last = asc[asc.length - 1]!.payload.resilienceSnapshot.scoring.organizationalRiskIndex;
  const net = last - first;

  const lines: string[] = [];
  lines.push(
    normalizeOperationalText(
      `Across ${asc.length} ordered captures, organizational risk index moved from ${first} to ${last} (net ${net >= 0 ? "+" : ""}${net}).`,
    ),
  );
  if (indexImproved > indexRegressed) {
    lines.push(
      "Pairwise steps show more index easings than increases — the modeled portfolio is trending toward lower headline exposure in this window.",
    );
  } else if (indexRegressed > indexImproved) {
    lines.push(
      "Pairwise steps show more index increases than easings — review recent graph edits and PRI weight notes before treating as maturity loss.",
    );
  } else {
    lines.push("Index direction is mixed across adjacent captures — tie narrative to explicit compare segments rather than a single slope.");
  }

  if (blastImproved >= Math.floor((asc.length - 1) / 2)) {
    lines.push(
      "Mean modeled blast radius improved in a majority of adjacent steps — scenario footprint is narrowing in aggregate.",
    );
  }

  return {
    windowEntries: asc.length,
    indexImprovedCount: indexImproved,
    indexRegressedCount: indexRegressed,
    indexFlatCount: indexFlat,
    meanBlastImprovedCount: blastImproved,
    executiveLines: lines.map((t) => normalizeOperationalText(t)),
    sources: ["memory:trends:pairwise", `memory:trends:window=${asc.length}`],
  };
}
