import { explainPropagationFromResult } from "@/services/explainability/propagation-rationale";
import { explainRecoveryPostureLine } from "@/services/explainability/resilience-interpretation";
import { normalizeOperationalText } from "@/services/explainability/text";

import type { SimulationOperationalIntelligence } from "@/types/explainability";
import type { SimulationRunResult } from "@/types/simulation";

function structuralNoteFromRun(run: SimulationRunResult): string {
  const kinds = run.cascading.affectedByKind;
  const parts: string[] = [];
  const order: [string, string][] = [
    ["system", "systems"],
    ["workflow", "workflows"],
    ["vendor", "vendors"],
    ["user", "people nodes"],
  ];
  for (const [key, label] of order) {
    const n = kinds[key];
    if (n && n > 0) {
      parts.push(`${n} ${label}`);
    }
  }
  const scope =
    parts.length > 0
      ? `The modeled cascade touches ${parts.join(", ")} within the dependency window.`
      : "The cascade footprint is narrow in this slice — enrich dependencies to sharpen structural readouts.";
  const dom = run.operationalPropagation.operationalLayerAnalysis.dominantLayerIds;
  const layerText =
    dom.length > 0
      ? ` Operational lenses most stressed: ${dom.slice(0, 4).join(", ")}.`
      : "";
  return normalizeOperationalText(
    `${scope}${layerText} Category: ${run.category}. Applicability: ${normalizeOperationalText(run.applicabilityNarrative)}`,
  );
}

function gapSignalsFromRun(run: SimulationRunResult): string[] {
  return run.weaknesses
    .slice(0, 4)
    .map((w) =>
      normalizeOperationalText(
        `Observed gap — ${w.title.toLowerCase()}: ${normalizeOperationalText(w.detail)}`,
      ),
    )
    .filter(Boolean);
}

/**
 * Transforms deterministic simulation outputs into executive-readable operational intelligence.
 */
export function composeSimulationOperationalIntelligence(
  run: SimulationRunResult,
): SimulationOperationalIntelligence {
  const prop = run.operationalPropagation;
  const propagation = explainPropagationFromResult(prop);

  const affected = prop.affectedNodeIds.length;
  const leadershipSummary = normalizeOperationalText(
    [
      `${run.title}: the dependency-weighted model reaches ${affected} elements within ${prop.maxDepth} hops.`,
      `Blast radius is ${run.blastRadius.score}/100 with strain index ${prop.operationalStrainIndex.toFixed(2)} on a 0–5 scale — these figures summarize operational load, not likelihood scores.`,
      explainRecoveryPostureLine(run.impact),
    ].join(" "),
  );

  const preparednessContext = normalizeOperationalText(
    "Preparedness here is interpreted from graph attributes and propagation mechanics in this run — read it alongside the organization-level Prepared Risk Index, not as a standalone assurance statement.",
  );

  const scoringJustification = normalizeOperationalText(
    `${prop.explanation.finalBlastRationale} ${prop.blastRadius.summary}`,
  );

  return {
    schemaVersion: "1",
    leadershipSummary,
    structuralNote: structuralNoteFromRun(run),
    propagation,
    preparednessContext,
    scoringJustification,
    gapSignals: gapSignalsFromRun(run),
  };
}
