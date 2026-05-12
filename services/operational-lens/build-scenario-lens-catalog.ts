import type { ScenarioLensEntry } from "@/types/operational-lens";
import type { SimulationRunResult } from "@/types/simulation";

const MAX_IDS = 64;

/** Exported for client story cards — deterministic cap + sort */
export function capNodeIdsForLens(ids: readonly string[]): string[] {
  return [...new Set(ids)].sort((a, b) => a.localeCompare(b)).slice(0, MAX_IDS);
}

function capSortIds(ids: readonly string[]): string[] {
  return capNodeIdsForLens(ids);
}

/**
 * Builds a graph-aware scenario index for the operational lens — propagation scope,
 * escalation footprint, and weakness hooks for cross-module highlighting.
 */
export function buildScenarioLensCatalog(
  results: readonly SimulationRunResult[],
): Record<string, ScenarioLensEntry> {
  const out: Record<string, ScenarioLensEntry> = {};

  for (const run of results) {
    const propagationNodeIds = capSortIds(run.operationalPropagation.affectedNodeIds);
    const chain = new Set<string>();
    for (const step of run.escalation) {
      for (const id of step.affectedNodeIds) {
        chain.add(id);
      }
    }
    const chainNodeIds = capSortIds([...chain]);
    const weaknessKeys = run.weaknesses.slice(0, 10).map((w) => w.key);
    const weaknessTitles = run.weaknesses.slice(0, 6).map((w) => w.title);
    const cascade0 = run.cascading.cascadeNarrative[0]?.trim() ?? "";
    const contextLines = [
      `Modeled strain index ${run.operationalPropagation.operationalStrainIndex.toFixed(2)}/5 across ${run.operationalPropagation.affectedNodeIds.length} nodes within ${run.operationalPropagation.maxDepth} hops.`,
      cascade0 ? cascade0 : null,
      run.blastRadius.summary.trim() || null,
    ].filter((x): x is string => Boolean(x));

    const layerLines = [...run.operationalPropagation.operationalLayerAnalysis.byLayer]
      .filter((s) => s.aggregateStrain > 0.02)
      .sort((a, b) => b.aggregateStrain - a.aggregateStrain || a.layerId.localeCompare(b.layerId))
      .slice(0, 3)
      .map(
        (s) =>
          `${s.label}: strain budget ${s.aggregateStrain.toFixed(2)} across ${s.affectedNodeCount} nodes.`,
      );

    out[run.scenarioId] = {
      scenarioId: run.scenarioId,
      propagationNodeIds,
      chainNodeIds,
      weaknessKeys,
      weaknessTitles,
      operationalStrainIndex: run.operationalPropagation.operationalStrainIndex,
      contextLines: contextLines.slice(0, 4),
      layerContextLines: layerLines.length > 0 ? layerLines : [run.operationalPropagation.operationalLayerAnalysis.crossLayerPropagationSummary],
    };
  }

  return out;
}
