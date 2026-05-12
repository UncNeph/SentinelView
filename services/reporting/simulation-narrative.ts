import { composeSimulationOperationalIntelligence } from "@/services/explainability/simulation-intelligence";
import { explainOperationalImpacts, formatImpactBand } from "@/services/reporting/impact-language";

import type { SimulationNarrative } from "@/types/narrative";
import type { SimulationRunResult } from "@/types/simulation";

function trimSentence(s: string): string {
  return s.replace(/\s+/g, " ").trim();
}

/**
 * Composes a structured leadership narrative from deterministic simulation outputs.
 */
export function composeSimulationNarrative(run: SimulationRunResult): SimulationNarrative {
  const intelligence = composeSimulationOperationalIntelligence(run);

  const first = run.escalation[0];
  const last = run.escalation[run.escalation.length - 1];

  const whatHappened: string[] = [];
  if (first) {
    whatHappened.push(
      trimSentence(
        `The scenario opens with ${first.title.toLowerCase()}: ${first.narrative}`,
      ),
    );
  }
  if (run.escalation.length > 1 && last && last !== first) {
    whatHappened.push(
      trimSentence(
        `The chain concludes with ${last.title.toLowerCase()}: ${last.narrative}`,
      ),
    );
  }
  if (whatHappened.length === 0) {
    whatHappened.push(
      "This scenario is waiting on richer dependency detail to describe a specific chain — the structure below still frames how leadership should think about priorities.",
    );
  }

  const weaknessTitles = run.weaknesses
    .slice(0, 3)
    .map((w) => w.title.toLowerCase());
  const weaknessClause =
    weaknessTitles.length > 0
      ? ` Observable gaps include ${weaknessTitles.join(", ")}.`
      : "";

  const whyItMatters = trimSentence(
    `This matters because operational risk is rarely a single tool failure — it is the way work pauses, re-routes, and consumes leadership attention.${weaknessClause} The modeled blast radius (${run.blastRadius.score} on a 0–100 scale) reflects dependency-weighted strain propagation (depth ≤ ${run.operationalPropagation.maxDepth}), not threat pathing.`,
  );

  const cascadeLines = run.cascading.cascadeNarrative.slice(0, 3);
  const impactLines = explainOperationalImpacts(run.impact).map(
    (row) =>
      `${row.label} (${formatImpactBand(run.impact[row.dimension])}): ${row.explanation}`,
  );

  const propBlock = intelligence.propagation;
  const strainExplain = [
    intelligence.leadershipSummary,
    propBlock.framing,
    ...propBlock.rationaleLines.slice(0, 4),
    ...propBlock.amplificationLines.slice(0, 3),
    ...propBlock.resilienceLines.slice(0, 2),
    propBlock.blastJustification,
    ...cascadeLines,
    ...impactLines,
  ].map(trimSentence);

  const whatBreaks = strainExplain;

  const whatToPrioritize = run.remediations.slice(0, 4).map((r) => ({
    title: r.title,
    guidance: trimSentence(
      `${r.rationale} This ranks ${r.rank} based on modeled reduction value for this scenario.`,
    ),
  }));

  const headline = trimSentence(
    `${run.title}: a structured look at how this event could interrupt delivery, assurance, and recovery — without assuming worst-case technical detail.`,
  );

  return {
    scenarioId: run.scenarioId,
    title: run.title,
    category: run.category,
    headline,
    whatHappened,
    whyItMatters,
    whatBreaks,
    whatToPrioritize,
    impactExplanations: explainOperationalImpacts(run.impact),
    operationalIntelligence: intelligence,
  };
}
