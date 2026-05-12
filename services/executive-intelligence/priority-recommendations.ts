import type { ExecutivePriorityRecommendation } from "@/types/executive-intelligence";
import type { OperationalObservation } from "@/types/operational-observations";
import type { SimulationRunResult } from "@/types/simulation";

function dedupeRemediations(
  runs: readonly SimulationRunResult[],
): Map<string, { score: number; runTitle: string; item: SimulationRunResult["remediations"][number] }> {
  const map = new Map<
    string,
    { score: number; runTitle: string; item: SimulationRunResult["remediations"][number] }
  >();
  for (const run of runs) {
    for (const r of run.remediations) {
      const key = r.title.toLowerCase().trim();
      const existing = map.get(key);
      if (!existing || r.priorityScore > existing.score) {
        map.set(key, { score: r.priorityScore, runTitle: run.title, item: r });
      }
    }
  }
  return map;
}

/**
 * Board-style ordered actions: top deduped remediations, then high-priority observations.
 */
export function buildExecutivePriorityRecommendations(
  simulations: readonly SimulationRunResult[],
  observations: readonly OperationalObservation[],
  limit = 12,
): ExecutivePriorityRecommendation[] {
  const merged = dedupeRemediations(simulations);
  const ranked = [...merged.values()].sort(
    (a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title),
  );

  const remediations: ExecutivePriorityRecommendation[] = ranked.slice(0, 8).map((entry) => ({
    rank: 0,
    kind: "remediation" as const,
    title: entry.item.title,
    detail: entry.item.rationale,
    sources: [
      `remediation:priorityScore=${entry.score}`,
      `simulation:${entry.runTitle}`,
      `category:${entry.item.category}`,
    ],
  }));

  const obsSorted = [...observations].sort(
    (a, b) => b.priority - a.priority || a.id.localeCompare(b.id),
  );
  const observationRecs: ExecutivePriorityRecommendation[] = [];
  for (const o of obsSorted) {
    if (remediations.length + observationRecs.length >= limit) break;
    observationRecs.push({
      rank: 0,
      kind: "operational_observation",
      title: o.statement.length > 140 ? `${o.statement.slice(0, 137)}…` : o.statement,
      detail: `Observation rule ${o.id} (${o.category}).`,
      sources: [...o.sources, `rule:${o.id}`],
    });
  }

  const combined: ExecutivePriorityRecommendation[] = [...remediations, ...observationRecs];
  if (combined.length < limit) {
    combined.push({
      rank: 0,
      kind: "portfolio_signal",
      title: "Reconcile prepared risk contributors with simulation peaks",
      detail:
        "Where PRI contributors and scenario blast diverge, treat the gap as modeling coverage to refine — not contradictory signals.",
      sources: ["portfolio:pri_vs_simulation"],
    });
  }

  return combined.slice(0, limit).map((r, i) => ({ ...r, rank: i + 1 }));
}
