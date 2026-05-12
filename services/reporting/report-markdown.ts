import { buildExecutiveIntelligenceBriefing } from "@/services/executive-intelligence/build-executive-intelligence-briefing";
import { executiveBriefingFromIntelligence } from "@/services/executive-intelligence/legacy-adapter";
import { composeRemediationNarratives } from "@/services/reporting/remediation-narrative";
import { composeSimulationNarrative } from "@/services/reporting/simulation-narrative";

import type { ExecutiveReportDocument } from "@/types/narrative";
import type { OrganizationalRiskAnalysis } from "@/services/risk-engine/analyze-organization";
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

export function buildExecutiveMarkdownReport(input: {
  organizationId: string;
  organizationName: string;
  analysis: OrganizationalRiskAnalysis;
  simulations: readonly SimulationRunResult[];
}): ExecutiveReportDocument {
  const generatedAt = new Date().toISOString();
  const intelligence = buildExecutiveIntelligenceBriefing({
    organizationId: input.organizationId,
    organizationName: input.organizationName,
    analysis: input.analysis,
    simulations: input.simulations,
  });
  const briefing = executiveBriefingFromIntelligence(intelligence);

  const lines: string[] = [];
  lines.push(`# SentinelView executive intelligence report`);
  lines.push("");
  lines.push(`**Organization:** ${input.organizationName}`);
  lines.push(`**Generated:** ${new Date(generatedAt).toLocaleString()}`);
  lines.push(`**Prepared risk index:** ${input.analysis.scores.organizationalRiskIndex}/100`);
  lines.push(
    `*(Weights v${input.analysis.scores.preparedRiskIndex.weightsVersion} — higher score = greater modeled operational exposure.)*`,
  );
  lines.push("");
  const pri = input.analysis.scores.preparedRiskIndex;
  lines.push(`## Prepared risk index breakdown`);
  lines.push(
    "Sub-scores are 0–100 stress per dimension; portfolio weights sum to 1. Contributions are `weight × raw`.",
  );
  lines.push("");
  for (const s of [...pri.subcategories].sort((a, b) => b.weightedContribution - a.weightedContribution)) {
    lines.push(
      `- **${s.label}** — raw ${s.rawScore}, weight ${s.weight.toFixed(2)}, contribution ${s.weightedContribution.toFixed(1)}`,
    );
  }
  lines.push("");
  if (pri.amplificationNarratives.length > 0) {
    lines.push(`### Exposure amplifiers`);
    pri.amplificationNarratives.forEach((t) => lines.push(`- ${t}`));
    lines.push("");
  }
  if (pri.resilienceOffsets.length > 0) {
    lines.push(`### Resilience offsets`);
    pri.resilienceOffsets.forEach((t) => lines.push(`- ${t}`));
    lines.push("");
  }
  if (pri.operationalObservations.length > 0) {
    lines.push(`### Operational observations`);
    pri.operationalObservations.forEach((t) => lines.push(`- ${t}`));
    lines.push("");
  }
  lines.push(`## Executive summary`);
  lines.push(briefing.postureSummary);
  lines.push("");
  lines.push(`### Priority themes`);
  briefing.priorityThemes.forEach((t) => lines.push(`- ${t}`));
  lines.push("");
  lines.push(`### Resilience orientation`);
  lines.push(briefing.resilienceNote);
  lines.push("");
  lines.push(`### Suggested leadership moves`);
  briefing.suggestedMoves.forEach((m) => lines.push(`- ${m}`));
  lines.push("");
  lines.push(`## Leadership briefing — deterministic engine`);
  lines.push(
    "The following ten slices are synthesized from the same inputs as the dashboard. Each observation lists citeable `sources` in the structured bundle (API/UI), not prose invention.",
  );
  lines.push("");
  lines.push(`### 1. Executive summary`);
  lines.push(intelligence.executiveSummary.headline);
  intelligence.executiveSummary.supportingLines.forEach((l) => lines.push(`- ${l}`));
  lines.push("");
  lines.push(`### 2. Operational posture`);
  lines.push(intelligence.operationalPosture.statement);
  lines.push("");
  lines.push(`### 3. Concentration observations`);
  intelligence.concentrationObservations.forEach((c) =>
    lines.push(`- ${c.text} *(${c.sources.join(", ")})*`),
  );
  lines.push("");
  lines.push(`### 4. Resilience orientation`);
  lines.push(intelligence.resilienceOrientation.statement);
  if (intelligence.resilienceOrientation.offsetHighlights.length > 0) {
    lines.push("");
    lines.push("*Prepared risk offsets:*");
    intelligence.resilienceOrientation.offsetHighlights.forEach((t) => lines.push(`- ${t}`));
  }
  lines.push("");
  lines.push(`### 5. Coordination strain indicators`);
  intelligence.coordinationStrainIndicators.forEach((c) =>
    lines.push(`- ${c.text} *(${c.sources.join(", ")})*`),
  );
  lines.push("");
  lines.push(`### 6. Recovery confidence indicators`);
  intelligence.recoveryConfidenceIndicators.forEach((c) =>
    lines.push(`- ${c.text} *(${c.sources.join(", ")})*`),
  );
  lines.push("");
  lines.push(`### 7. Simulation synthesis`);
  lines.push(intelligence.simulationSynthesis.overview);
  intelligence.simulationSynthesis.perScenario.forEach((s) =>
    lines.push(`- **${s.title}:** ${s.oneLine}`),
  );
  lines.push("");
  lines.push(`### 8. Priority recommendations`);
  intelligence.priorityRecommendations.forEach((p) =>
    lines.push(`- **${p.rank}.** ${p.title} — *${p.kind}* — ${p.detail}`),
  );
  lines.push("");
  lines.push(`### 9. Structural weakness interpretation`);
  intelligence.structuralWeaknessInterpretation.forEach((c) =>
    lines.push(`- ${c.text} *(${c.sources.join(", ")})*`),
  );
  lines.push("");
  lines.push(`### 10. Operational stabilization framing`);
  lines.push(intelligence.operationalStabilizationFraming.framing);
  intelligence.operationalStabilizationFraming.nextSteps.forEach((s) => lines.push(`- ${s}`));
  lines.push("");
  lines.push(`## Methodology`);
  lines.push(
    "This report is produced from structured, deterministic models — not probabilistic forecasts. It translates modeled weaknesses and dependencies into operational language leadership can act on.",
  );
  lines.push("");

  const orgIntel = intelligence.organizationIntelligence;
  lines.push(`## Organization operational intelligence synthesis`);
  lines.push(orgIntel.structural.summary);
  lines.push("");
  lines.push(`*Structural observations:*`);
  orgIntel.structural.observations.forEach((o) => lines.push(`- ${o}`));
  lines.push("");
  lines.push(orgIntel.preparedness.indexFraming);
  lines.push("");
  orgIntel.preparedness.contributorSummaries.forEach((c) => lines.push(`- ${c}`));
  lines.push("");
  if (orgIntel.simulationThemes && orgIntel.simulationThemes.length > 0) {
    lines.push(`*Scenario cross-check:*`);
    orgIntel.simulationThemes.forEach((t) => lines.push(`- ${t}`));
    lines.push("");
  }

  if (orgIntel.observationEngine.observations.length > 0) {
    lines.push(`## Rules-based operational observations`);
    lines.push(
      "Deterministic rules on preparedness sub-scores, exposure, graph shape, and optional simulations. Sources are citeable engine fields — not generative text.",
    );
    lines.push("");
    for (const obs of orgIntel.observationEngine.observations) {
      lines.push(`- **${obs.statement}**`);
      lines.push(`  - *Sources:* ${obs.sources.join("; ")}`);
    }
    lines.push("");
  }

  lines.push(`## Scenario narratives`);
  for (const run of [...input.simulations].sort((a, b) =>
    a.title.localeCompare(b.title),
  )) {
    const story = composeSimulationNarrative(run);
    lines.push(`### ${story.title}`);
    lines.push(`*${story.headline}*`);
    lines.push("");
    lines.push(`**What happened**`);
    story.whatHappened.forEach((p) => lines.push(`- ${p}`));
    lines.push("");
    lines.push(`**Why it matters**`);
    lines.push(story.whyItMatters);
    lines.push("");
    lines.push(`**Operational intelligence synthesis**`);
    lines.push(story.operationalIntelligence.leadershipSummary);
    lines.push("");
    lines.push(`*Structural context:* ${story.operationalIntelligence.structuralNote}`);
    lines.push("");
    lines.push(`*Preparedness framing:* ${story.operationalIntelligence.preparednessContext}`);
    lines.push("");
    lines.push(`*Scoring justification:* ${story.operationalIntelligence.scoringJustification}`);
    lines.push("");
    if (story.operationalIntelligence.gapSignals.length > 0) {
      lines.push(`*Modeled gap signals:*`);
      story.operationalIntelligence.gapSignals.forEach((g) => lines.push(`- ${g}`));
      lines.push("");
    }
    lines.push(`*Propagation rationale:* ${story.operationalIntelligence.propagation.framing}`);
    story.operationalIntelligence.propagation.rationaleLines.forEach((r) =>
      lines.push(`- ${r}`),
    );
    lines.push("");
    lines.push(`**What strains operationally**`);
    story.whatBreaks.forEach((p) => lines.push(`- ${p}`));
    lines.push("");
    lines.push(`**Prioritize**`);
    story.whatToPrioritize.forEach((p) =>
      lines.push(`- **${p.title}** — ${p.guidance}`),
    );
    lines.push("");
  }

  lines.push(`## Consolidated remediation focus`);
  const merged = dedupeRemediations(input.simulations);
  const ranked = [...merged.values()]
    .sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title))
    .slice(0, 12);
  const reranked = ranked.map((entry, index) => ({
    ...entry.item,
    rank: index + 1,
  }));
  const narratives = composeRemediationNarratives(reranked);
  narratives.forEach((n) => {
    lines.push(`### ${n.rank}. ${n.title}`);
    lines.push(`*${n.categoryLabel}*`);
    lines.push(n.whyThisMatters);
    lines.push("");
    lines.push(`**Next step:** ${n.recommendedAction}`);
    lines.push("");
  });

  lines.push(`## Appendix: modeled weaknesses (latest run)`);
  const weaknessMap = new Map<string, string>();
  for (const run of input.simulations) {
    for (const w of run.weaknesses) {
      weaknessMap.set(w.key, w.title);
    }
  }
  [...weaknessMap.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .forEach(([key, title]) => lines.push(`- **${key}** — ${title}`));

  const markdown = lines.join("\n");

  return {
    schemaVersion: "1",
    markdown,
    generatedAt,
    organizationId: input.organizationId,
    organizationName: input.organizationName,
    simulationCount: input.simulations.length,
  };
}
