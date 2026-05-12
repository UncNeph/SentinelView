import "server-only";

import type { PropagationReasoningLog, PropagationReasoningLogEntry } from "@/types/governance-traceability";
import type { SimulationRunResult } from "@/types/simulation";

const MAX_WIDENING = 12;
const MAX_EVENTS = 16;
const MAX_FOOTPRINTS = 14;

export function buildPropagationReasoningLogForRun(
  run: SimulationRunResult,
): PropagationReasoningLog {
  const { explanation, edgeFootprints } = run.operationalPropagation;
  const entries: PropagationReasoningLogEntry[] = [];

  entries.push({
    kind: "widening",
    text: `Origin: ${explanation.origin.summary}`,
  });

  for (const line of explanation.whyPropagationWidened.slice(0, MAX_WIDENING)) {
    entries.push({ kind: "widening", text: line });
  }

  for (const ev of explanation.amplification.slice(0, MAX_EVENTS)) {
    entries.push({
      kind: "amplification",
      text: ev.label,
      ruleId: ev.ruleId,
      ruleKind: ev.ruleKind,
      nodeId: ev.nodeId,
      edgeId: ev.edgeId,
    });
  }
  for (const ev of explanation.dampening.slice(0, MAX_EVENTS)) {
    entries.push({
      kind: "dampening",
      text: ev.label,
      ruleId: ev.ruleId,
      ruleKind: ev.ruleKind,
      nodeId: ev.nodeId,
      edgeId: ev.edgeId,
    });
  }

  entries.push({
    kind: "blast_rationale",
    text: explanation.finalBlastRationale,
  });

  const edgeFootprintSample = [...edgeFootprints]
    .sort((a, b) => b.traversalCount - a.traversalCount)
    .slice(0, MAX_FOOTPRINTS)
    .map((e) => ({
      edgeId: e.edgeId,
      kind: e.kind,
      traversalCount: e.traversalCount,
      meanTransfer: e.meanTransfer,
    }));

  return {
    scenarioId: run.scenarioId,
    scenarioTitle: run.title,
    originSummary: explanation.origin.summary,
    entries,
    edgeFootprintSample,
  };
}
