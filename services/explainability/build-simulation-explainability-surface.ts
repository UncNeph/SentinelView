import type { SimulationNarrative } from "@/types/narrative";
import type { OperationalObservation, OperationalObservationBundle } from "@/types/operational-observations";
import type { SimulationRunResult } from "@/types/simulation";

export type EdgeInfluenceRow = {
  key: string;
  edgeKind: string;
  edgeId: string;
  traversalCount: number;
  meanTransfer: string;
  caption: string;
};

/**
 * Top dependency edges by traversal intensity for relationship-influence copy.
 */
export function buildEdgeInfluenceRows(
  run: SimulationRunResult,
  limit = 8,
): readonly EdgeInfluenceRow[] {
  return [...run.operationalPropagation.edgeFootprints]
    .sort(
      (a, b) =>
        b.traversalCount - a.traversalCount ||
        b.meanTransfer - a.meanTransfer ||
        a.edgeId.localeCompare(b.edgeId),
    )
    .slice(0, limit)
    .map((e, i) => ({
      key: `${e.edgeId}-${i}`,
      edgeId: e.edgeId,
      edgeKind: e.kind,
      traversalCount: e.traversalCount,
      meanTransfer: e.meanTransfer.toFixed(3),
      caption: `This ${e.kind.replace(/_/g, " ")} relationship carried repeated strain transfers during the modeled run (${e.traversalCount} traversals, mean transfer ${e.meanTransfer.toFixed(3)}).`,
    }));
}

export function partitionObservationsForExplainability(
  bundle: OperationalObservationBundle | undefined,
): {
  suiteLinked: readonly OperationalObservation[];
  postureSignals: readonly OperationalObservation[];
} {
  if (!bundle) {
    return { suiteLinked: [], postureSignals: [] };
  }
  const suiteLinked = bundle.observations.filter((o) =>
    o.sources.some((s) => s.startsWith("sim:")),
  );
  const postureSignals = bundle.observations
    .filter((o) => !o.sources.some((s) => s.startsWith("sim:")))
    .filter((o) => o.sources.some((s) => s.startsWith("pri:") || s.startsWith("graph:")))
    .sort((a, b) => b.priority - a.priority || a.id.localeCompare(b.id))
    .slice(0, 5);
  return { suiteLinked, postureSignals };
}

export type ScoreNarrativeBlock = {
  id: "blast" | "strain" | "reach" | "readout";
  title: string;
  summary: string;
  detailLines: readonly string[];
};

/**
 * Layered score copy for drilldown — all strings trace to `run` / narrative fields.
 */
export function buildScoreExplanationBlocks(
  run: SimulationRunResult,
  narrative: SimulationNarrative,
): readonly ScoreNarrativeBlock[] {
  const prop = run.operationalPropagation;
  const blast = run.blastRadius;

  return [
    {
      id: "blast",
      title: "Blast radius score",
      summary: `${blast.score}/100 across ${blast.affectedCount} modeled elements in scope.`,
      detailLines: [
        blast.summary,
        narrative.operationalIntelligence.propagation.blastJustification,
      ],
    },
    {
      id: "strain",
      title: "Operational strain index",
      summary: `${prop.operationalStrainIndex.toFixed(2)} on a 0–5 scale — dependency-weighted load, not likelihood.`,
      detailLines: [
        ...narrative.operationalIntelligence.propagation.rationaleLines.slice(0, 3),
        ...narrative.operationalIntelligence.propagation.amplificationLines.slice(0, 2),
      ],
    },
    {
      id: "reach",
      title: "Reach and mechanics",
      summary: `Propagation depth cap ${prop.maxDepth}; ${prop.edgeFootprints.length} propagation-class edges carried measurable transfer in this run.`,
      detailLines: [
        prop.explanation.origin.summary,
        ...prop.explanation.whyPropagationWidened.slice(0, 3),
      ],
    },
    {
      id: "readout",
      title: "Executive readout",
      summary: narrative.operationalIntelligence.leadershipSummary,
      detailLines: [narrative.operationalIntelligence.scoringJustification],
    },
  ];
}
