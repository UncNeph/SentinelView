import type {
  SimulationPlaybackFrame,
  SimulationPlaybackMetrics,
  SimulationPlaybackPhaseId,
  SimulationPlaybackTimeline,
} from "@/types/simulation-playback";
import type { SimulationRunResult } from "@/types/simulation";

const MAX_HIGHLIGHT = 40;
const MAX_EXPANSION_FRAMES = 5;
const MAX_FRAMES_TOTAL = 18;

function sortUnique(ids: readonly string[]): string[] {
  return [...new Set(ids)].sort((a, b) => a.localeCompare(b));
}

function capHighlight(ids: readonly string[]): string[] {
  return sortUnique(ids).slice(0, MAX_HIGHLIGHT);
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function binDepthThresholds(maxDepth: number): number[] {
  if (maxDepth <= 0) return [];
  if (maxDepth <= MAX_EXPANSION_FRAMES) {
    return Array.from({ length: maxDepth }, (_, i) => i + 1);
  }
  const raw: number[] = [];
  for (let k = 1; k <= MAX_EXPANSION_FRAMES; k += 1) {
    const d = Math.ceil((k / MAX_EXPANSION_FRAMES) * maxDepth);
    raw.push(Math.max(1, Math.min(maxDepth, d)));
  }
  return [...new Set(raw)].sort((a, b) => a - b);
}

function nodesThroughDepth(
  affectedIds: readonly string[],
  strainByNode: SimulationRunResult["operationalPropagation"]["strainByNode"],
  maxDepthInclusive: number,
): string[] {
  return affectedIds.filter((id) => {
    const row = strainByNode[id];
    return row && row.minDepth <= maxDepthInclusive;
  });
}

function metricsForProgress(
  cumulativeCount: number,
  terminalCount: number,
  terminalStrain: number,
  terminalBlast: number,
  dampeningObserved: boolean,
  amplificationFactorCount: number,
): SimulationPlaybackMetrics {
  const t = terminalCount > 0 ? Math.min(1, cumulativeCount / terminalCount) : 0;
  return {
    cumulativeNodeCount: cumulativeCount,
    strainIndex: round2(terminalStrain * t),
    blastScore: Math.min(100, Math.round(terminalBlast * t)),
    dampeningObserved,
    amplificationFactorCount,
  };
}

function pushFrame(
  frames: SimulationPlaybackFrame[],
  partial: Omit<SimulationPlaybackFrame, "stepIndex">,
): void {
  frames.push({ ...partial, stepIndex: frames.length });
}

export function buildSimulationPlaybackTimeline(run: SimulationRunResult): SimulationPlaybackTimeline {
  const captions = run.playbackAuthoringHints?.phaseCaptions;
  const subtitleFor = (phase: SimulationPlaybackPhaseId, fallback: string) => {
    const c = captions?.[phase]?.trim();
    return c ? c : fallback;
  };

  const prop = run.operationalPropagation;
  const exp = prop.explanation;
  const seeds = sortUnique(exp.origin.seedNodeIds);
  const affected = sortUnique(prop.affectedNodeIds);
  const terminalStrain = prop.operationalStrainIndex;
  const terminalBlast = prop.blastRadius.score;
  const terminalCount = affected.length;
  const dampeningObserved = exp.dampening.length > 0;
  const amplificationFactorCount = exp.amplification.length;

  let maxDepth = 0;
  for (const id of affected) {
    const m = prop.strainByNode[id]?.minDepth ?? 0;
    maxDepth = Math.max(maxDepth, m);
  }

  const executiveBrief = [
    `Where it began: ${seeds.length} anchor${seeds.length === 1 ? "" : "s"}.`,
    `How far it reached: ${terminalCount} modeled elements within ${prop.maxDepth} dependency hops.`,
    `Strain settled at ${terminalStrain.toFixed(2)}/5 with blast ${terminalBlast}/100 — read as operational load, not likelihood.`,
  ].join(" ");

  const frames: SimulationPlaybackFrame[] = [];

  const ampCount = amplificationFactorCount;
  const baseMeta = (cumulative: number, tOverride?: number) => {
    const t = tOverride ?? (terminalCount > 0 ? Math.min(1, cumulative / terminalCount) : 0);
    return {
      cumulativeNodeCount: cumulative,
      strainIndex: round2(terminalStrain * t),
      blastScore: Math.min(100, Math.round(terminalBlast * t)),
      dampeningObserved,
      amplificationFactorCount: ampCount,
    } satisfies SimulationPlaybackMetrics;
  };

  pushFrame(frames, {
    phase: "origin",
    title: "Origin — where stress anchored",
    subtitle: subtitleFor("origin", "Scenario seeds on the organizational graph."),
    transitions: [
      exp.origin.summary.split(".")[0]?.trim() ? `${exp.origin.summary.split(".")[0].trim()}.` : "Disruption anchors on the modeled scenario entry points.",
      "The engine follows dependency and access relationships — the same structure your teams rely on for delivery.",
    ],
    highlightNodeIds: capHighlight(seeds),
    metrics: baseMeta(seeds.length, 0.12),
  });

  const depthBins = binDepthThresholds(maxDepth);
  for (const d of depthBins) {
    const inScope = nodesThroughDepth(affected, prop.strainByNode, d);
    const t = terminalCount > 0 ? Math.min(1, inScope.length / terminalCount) : 0;
    const widen = exp.whyPropagationWidened[0]?.trim();
    pushFrame(frames, {
      phase: "expansion",
      title: `Propagation — through depth ≤ ${d}`,
      subtitle: subtitleFor("expansion", "Cumulative scope widens along modeled dependencies."),
      transitions: [
        `Roughly ${inScope.length} element${inScope.length === 1 ? "" : "s"} sit within this ring or closer to the anchor.`,
        widen
          ? widen
          : "Each hop adds elements that inherit coordination and verification load from upstream relationships.",
      ],
      highlightNodeIds: capHighlight(inScope),
      metrics: baseMeta(inScope.length, t * 0.92),
    });
    if (frames.length >= MAX_FRAMES_TOTAL - 8) break;
  }

  pushFrame(frames, {
    phase: "strain_accumulation",
    title: "Operational strain accumulates",
    subtitle: subtitleFor("strain_accumulation", "Volume-weighted intensity across the affected footprint."),
    transitions: [
      `Strain index reaches ${terminalStrain.toFixed(2)} on a 0–5 scale as parallel paths overlap.`,
      run.cascading.cascadeNarrative[0]?.trim() ??
        "Delivery and verification work stack where dependencies converge.",
    ],
    highlightNodeIds: capHighlight(affected),
    metrics: metricsForProgress(
      terminalCount,
      terminalCount,
      terminalStrain,
      terminalBlast,
      dampeningObserved,
      ampCount,
    ),
  });

  const ampLines = [...exp.amplification]
    .sort((a, b) => a.ruleId.localeCompare(b.ruleId) || a.nodeId.localeCompare(b.nodeId))
    .slice(0, 4)
    .map((a) => a.label);
  pushFrame(frames, {
    phase: "dependency_escalation",
    title: "Dependency escalation — what amplified spread",
    subtitle: subtitleFor("dependency_escalation", "Structural amplifiers from the explainability bundle."),
    transitions:
      ampLines.length > 0
        ? ampLines
        : [
            "No strong modeled amplifiers fired in this slice — strain rose mainly through ordinary transfer bands.",
          ],
    highlightNodeIds: capHighlight(
      [...exp.amplification].sort((a, b) => a.nodeId.localeCompare(b.nodeId)).map((a) => a.nodeId),
    ),
    metrics: metricsForProgress(terminalCount, terminalCount, terminalStrain, terminalBlast, dampeningObserved, ampCount),
  });

  const dampLines = [...exp.dampening]
    .sort((a, b) => a.ruleId.localeCompare(b.ruleId) || a.nodeId.localeCompare(b.nodeId))
    .slice(0, 4)
    .map((d) => d.label);
  pushFrame(frames, {
    phase: "resilience_dampening",
    title: "Resilience — what slowed propagation",
    subtitle: subtitleFor("resilience_dampening", "Controls and resilience attributes that absorbed strain."),
    transitions:
      dampLines.length > 0
        ? dampLines
        : [
            "Few explicit dampeners registered — the cascade met limited modeled governance friction in this slice.",
          ],
    highlightNodeIds: capHighlight(
      [...exp.dampening].sort((a, b) => a.nodeId.localeCompare(b.nodeId)).map((d) => d.nodeId),
    ),
    metrics: metricsForProgress(terminalCount, terminalCount, terminalStrain, terminalBlast, dampeningObserved, ampCount),
  });

  pushFrame(frames, {
    phase: "blast_radius",
    title: "Blast radius — footprint stabilizes",
    subtitle: subtitleFor(
      "blast_radius",
      "Executive score reflects coverage, strain, and concentration posture.",
    ),
    transitions: [exp.finalBlastRationale, prop.blastRadius.summary],
    highlightNodeIds: capHighlight(affected),
    metrics: metricsForProgress(terminalCount, terminalCount, terminalStrain, terminalBlast, dampeningObserved, ampCount),
  });

  const esc = [...run.escalation].sort((a, b) => a.order - b.order);
  const escLimit = Math.min(esc.length, 4);
  for (let i = 0; i < escLimit; i += 1) {
    const step = esc[i]!;
    const scope = sortUnique([...step.affectedNodeIds]);
    pushFrame(frames, {
      phase: "leadership_coordination",
      title: `Coordination load — ${step.title}`,
      subtitle: subtitleFor(
        "leadership_coordination",
        "How leadership attention and cross-team sequencing typically track this mechanism.",
      ),
      transitions: [
        step.narrative.length > 220 ? `${step.narrative.slice(0, 217)}…` : step.narrative,
        "This stage is descriptive of operational drag — not a live incident timeline.",
      ],
      highlightNodeIds: capHighlight(scope),
      metrics: metricsForProgress(terminalCount, terminalCount, terminalStrain, terminalBlast, dampeningObserved, ampCount),
    });
    if (frames.length >= MAX_FRAMES_TOTAL - 1) break;
  }

  const recoveryLine = `Recovery intensity in the modeled profile: ${run.impact.recovery}/5 (0–5).`;
  const firstRemediation = run.remediations[0]?.title;
  pushFrame(frames, {
    phase: "recovery_stabilization",
    title: "Stabilization — recovery posture & priorities",
    subtitle: subtitleFor("recovery_stabilization", "Where the model suggests the system steadies if actions land."),
    transitions: [
      recoveryLine,
      firstRemediation
        ? `Highest-ranked stabilization lever: ${firstRemediation}`
        : "Add remediation detail to the graph to surface ranked stabilization actions.",
      "Playback ends on a planning note — outcomes depend on execution, not animation speed.",
    ],
    highlightNodeIds: capHighlight(
      run.remediations.flatMap((r) => r.targetNodeIds).slice(0, MAX_HIGHLIGHT),
    ),
    metrics: metricsForProgress(terminalCount, terminalCount, terminalStrain, terminalBlast, dampeningObserved, ampCount),
  });

  return {
    schemaVersion: "1",
    scenarioId: run.scenarioId,
    scenarioTitle: run.title,
    executiveBrief,
    frames,
    terminalStrainIndex: terminalStrain,
    terminalBlastScore: terminalBlast,
    terminalNodeCount: terminalCount,
  };
}
