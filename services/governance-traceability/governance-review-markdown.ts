import "server-only";

import type { GovernanceReviewPackage } from "@/types/governance-traceability";

function esc(s: string): string {
  return s.replace(/\|/g, "\\|");
}

/**
 * Review-oriented Markdown: tables and bullets suitable for governance readers.
 */
export function buildGovernanceReviewMarkdown(pkg: GovernanceReviewPackage): string {
  const lines: string[] = [];

  lines.push(`# SentinelView governance & traceability review`);
  lines.push("");
  lines.push(`**Organization** \`${pkg.organizationId}\` · **Generated** ${pkg.generatedAt}`);
  lines.push("");
  lines.push(`## Purpose`);
  lines.push(
    "Structured explainability for scores, propagation, observations, remediations, and simulation execution — all derived from deterministic engine outputs.",
  );
  lines.push("");
  lines.push(`## Non-claims`);
  for (const n of pkg.explainability.nonClaims) {
    lines.push(`- ${n}`);
  }
  lines.push("");
  lines.push(`## Graph provenance`);
  lines.push(`| Field | Value |`);
  lines.push(`| --- | --- |`);
  lines.push(`| Fingerprint (${pkg.graphFingerprint.algorithm}) | \`${pkg.graphFingerprint.hash16}\` |`);
  lines.push(`| Graph generated at | ${pkg.graphFingerprint.graphGeneratedAt} |`);
  lines.push(`| Nodes / edges | ${pkg.graphFingerprint.nodeCount} / ${pkg.graphFingerprint.edgeCount} |`);
  lines.push("");
  lines.push(`## Engine identity`);
  lines.push(`- Prepared risk weights: **v${pkg.engineIdentity.preparedRiskWeightsVersion}**`);
  lines.push(`- Organizational scoring prep version: **${pkg.engineIdentity.organizationalScoringPrepVersion}**`);
  lines.push(`- Simulation / propagation schemas: **${pkg.engineIdentity.simulationResultSchemaVersion}** / **${pkg.engineIdentity.operationalPropagationSchemaVersion}**`);
  lines.push("");
  lines.push(`## Scoring traceability`);
  lines.push(
    `**Organizational risk index:** ${pkg.scoring.organizationalRiskIndex}/100 · **Prepared overall:** ${pkg.scoring.preparedRiskOverall}/100`,
  );
  lines.push("");
  lines.push(`| Subcategory | Raw | Weight | Contribution |`);
  lines.push(`| --- | ---: | ---: | ---: |`);
  for (const r of pkg.scoring.subcategories) {
    lines.push(
      `| ${esc(r.label)} | ${r.rawScore} | ${(r.weight * 100).toFixed(0)}% | ${r.weightedContribution.toFixed(1)} |`,
    );
  }
  lines.push("");
  lines.push(`**Propagation prep (inputs to scoring):** max hops ${pkg.scoring.propagationPrepSummary.maxDependencyHops}, ` +
    `forward adjacency entries ${pkg.scoring.propagationPrepSummary.forwardAdjacencyEntries}, ` +
    `reachability node-inclusion count (sum of sets) ${pkg.scoring.propagationPrepSummary.reachabilitySeedCount}.`);
  lines.push("");
  lines.push(`**Node heat (orthogonal):** ${pkg.scoring.nodeHeatBlendReference}`);
  lines.push("");
  lines.push(`## Operational observation sources`);
  for (const o of pkg.observationSources) {
    const tag =
      o.lineage.kind === "prepared_subcategory_observation"
        ? `subcategory:${o.lineage.subcategoryId}`
        : o.lineage.kind === "prepared_portfolio_line"
          ? o.lineage.reference
          : o.lineage.reference;
    lines.push(`- **(${tag})** ${o.text}`);
  }
  lines.push("");
  lines.push(`## Simulation provenance`);
  for (const p of pkg.simulationProvenance) {
    lines.push(`### ${p.title} (\`${p.scenarioId}\`)`);
    lines.push(`- Run at: ${p.runAt}`);
    lines.push(`- Graph fingerprint: \`${p.graphFingerprintHash16}\``);
    lines.push(`- Applicability: ${p.applicabilityNarrative}`);
    lines.push(
      `- Seeds: ${p.seedNodeCount} (sample: ${p.seedNodeIdsSample.join(", ") || "—"}) · Hooks: ${p.scoringHookSnapshotCount}`,
    );
    lines.push(
      `- Blast ${p.blastRadiusScore}/100 (${p.blastAffectedCount} nodes) · Strain ${p.operationalStrainIndex} · Max depth ${p.propagationMaxDepth}`,
    );
    lines.push(`- Weakness keys: ${p.weaknessKeys.join(", ") || "—"}`);
    lines.push("");
  }
  lines.push(`## Propagation reasoning (per scenario)`);
  for (const log of pkg.propagationLogs) {
    lines.push(`### ${log.scenarioTitle}`);
    lines.push(`*${log.originSummary}*`);
    for (const e of log.entries) {
      lines.push(`- **${e.kind}** ${e.text}`);
    }
    lines.push("");
    lines.push(`*Top edge footprints (by traversal count):*`);
    for (const f of log.edgeFootprintSample) {
      lines.push(`- \`${f.edgeId}\` (${f.kind}) count ${f.traversalCount}, mean transfer ${f.meanTransfer.toFixed(3)}`);
    }
    lines.push("");
  }
  lines.push(`## Deterministic execution traces`);
  for (const tr of pkg.executionTraces) {
    lines.push(`### Scenario \`${tr.scenarioId}\``);
    if (tr.assumptionLines.length > 0) {
      lines.push(`**Recovery / planning assumptions**`);
      for (const a of tr.assumptionLines) lines.push(`- ${a}`);
      lines.push("");
    }
    for (const s of tr.steps) {
      lines.push(`${s.order}. *${s.phase}* — ${s.detail}`);
    }
    lines.push("");
  }
  lines.push(`## Remediation rationale (portfolio)`);
  lines.push(pkg.remediationPortfolioNote);
  lines.push("");
  lines.push(`*Methodology:* ${pkg.remediationMethodologyNote}`);
  lines.push("");
  for (const r of pkg.remediationRationale) {
    lines.push(`### #${r.rank} ${r.title}`);
    lines.push(`- Category: ${r.category} · Leverage: ${r.leverageClass ?? "—"} · Composite: ${r.compositeScore ?? "—"}`);
    lines.push(`- **Rationale:** ${r.simulationRationale}`);
    lines.push(`- **Contributing scenarios:** ${r.contributingScenarioIds.join(", ") || "—"}`);
    for (const ln of r.prioritizationExplainLines) {
      lines.push(`  - ${ln}`);
    }
    lines.push("");
  }
  lines.push(`## Historical execution references (organizational memory)`);
  if (pkg.historicalReferences.length === 0) {
    lines.push("_No captures indexed — run simulations with memory recording to establish lineage._");
  } else {
    for (const h of pkg.historicalReferences) {
      lines.push(
        `- **${h.capturedAt}** · \`${h.entryId}\` · ${h.triggerKind} · PRI ${h.preparedRiskIndexAtCapture ?? "—"} · sims ${h.simulationRunCount}${h.label ? ` · _${h.label}_` : ""}`,
      );
    }
  }
  lines.push("");
  lines.push(`## Simulation audit history (from memory captures)`);
  if (pkg.auditHistory.length === 0) {
    lines.push("_No audit rows — immutable captures appear here after post-simulation memory runs._");
  } else {
    lines.push(`| Captured | Trigger | Sims | Mean blast | Mean strain |`);
    lines.push(`| --- | --- | ---: | ---: | ---: |`);
    for (const a of pkg.auditHistory) {
      lines.push(
        `| ${a.capturedAt} | ${a.triggerKind} | ${a.completedSimulations} | ${a.meanBlastScore ?? "—"} | ${a.meanStrainIndex ?? "—"} |`,
      );
    }
  }
  lines.push("");

  return lines.join("\n");
}
