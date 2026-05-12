import "server-only";

import type { BoardroomBriefingPayload, BoardroomReportDocument } from "@/types/boardroom-reporting";

/**
 * Boardroom-oriented Markdown: calm headings, short blocks, tables where scannable.
 * Avoids SOC verbs and alarm stacking per product guidance.
 */
export function buildBoardroomMarkdownReport(payload: BoardroomBriefingPayload): BoardroomReportDocument {
  const lines: string[] = [];

  lines.push("# Operational resilience briefing");
  lines.push("");
  lines.push(`**Organization:** ${payload.organizationName}`);
  lines.push(`**Prepared:** ${new Date(payload.generatedAt).toLocaleString()}`);
  lines.push("");
  lines.push(
    "*Internal SentinelView model read — for leadership and strategic review. Not a security operations report.*",
  );
  lines.push("");

  lines.push("## Executive posture snapshot");
  payload.postureSnapshot.forEach((p) => lines.push(p));
  lines.push("");

  lines.push("## Structural concentration");
  payload.structuralConcentration.forEach((p) => lines.push(p));
  lines.push("");

  lines.push("## Resilience trajectory");
  payload.resilienceTrajectory.forEach((p) => lines.push(p));
  lines.push("");

  lines.push("## Modeled disruption exposure");
  payload.modeledDisruptionExposure.forEach((p) => lines.push(p));
  lines.push("");

  lines.push("## Operational stabilization priorities");
  payload.stabilizationPriorities.forEach((s) => {
    lines.push(`${s.rank}. **${s.title}** — ${s.line}`);
  });
  lines.push("");

  lines.push("## Recovery confidence");
  payload.recoveryConfidence.forEach((p) => lines.push(p));
  lines.push("");

  lines.push("## Propagation overview");
  lines.push("| Stage | Depth | Nodes | Fragility hint |");
  lines.push("| --- | ---: | ---: | ---: |");
  for (const r of payload.propagationOverview) {
    lines.push(`| ${r.title} | ${r.depth} | ${r.nodeCount} | ${r.fragilityHint} |`);
  }
  lines.push("");
  lines.push(
    "*Fragility hint is a coarse 0–100 ring read from the visualization payload — relative to this graph slice only.*",
  );
  lines.push("");

  lines.push("## Resilience journey summary");
  payload.resilienceJourneySummary.forEach((p) => lines.push(p));
  lines.push("");

  lines.push("## Remediation prioritization reporting");
  payload.remediationPrioritizationLines.forEach((p) => lines.push(p));
  lines.push("");

  lines.push("## Strategic recommendations");
  payload.strategicRecommendations.forEach((p) => lines.push(`- ${p}`));
  lines.push("");

  lines.push("---");
  lines.push("*End of briefing — regenerate from the product when the graph or captures change.*");

  return {
    schemaVersion: "1",
    markdown: lines.join("\n"),
    generatedAt: payload.generatedAt,
    organizationId: payload.organizationId,
    organizationName: payload.organizationName,
  };
}
