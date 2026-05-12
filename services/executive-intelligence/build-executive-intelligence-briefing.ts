import { composeOrganizationOperationalIntelligence } from "@/services/explainability/organization-intelligence";
import { normalizeOperationalText } from "@/services/explainability/text";
import { executiveResilienceOrientationStatement, executiveRiskPostureStatement } from "@/services/executive-intelligence/posture-lines";
import { buildExecutivePriorityRecommendations } from "@/services/executive-intelligence/priority-recommendations";
import { buildExecutivePriorityThemes } from "@/services/executive-intelligence/priority-themes";

import type { OrganizationalRiskAnalysis } from "@/services/risk-engine/analyze-organization";
import type {
  ExecutiveCitedLine,
  ExecutiveIntelligenceBriefing,
  ExecutiveSimulationLine,
} from "@/types/executive-intelligence";
import type { PreparedRiskSubcategoryId } from "@/types/prepared-risk-index";
import type { SimulationRunResult } from "@/types/simulation";

const CONCENTRATION_CATEGORIES = new Set([
  "concentration",
  "vendor_recovery",
  "privilege",
  "compliance_workflow",
]);

const COORDINATION_CATEGORIES = new Set([
  "coordination",
  "strain",
  "dependency",
  "propagation",
]);

function priRaw(
  analysis: OrganizationalRiskAnalysis,
  id: PreparedRiskSubcategoryId,
): number {
  return analysis.scores.preparedRiskIndex.subcategories.find((s) => s.id === id)?.rawScore ?? 0;
}

function toCitedLine(o: { id: string; statement: string; sources: readonly string[] }): ExecutiveCitedLine {
  return { id: o.id, text: normalizeOperationalText(o.statement), sources: o.sources };
}

function concentrationLines(
  analysis: OrganizationalRiskAnalysis,
  observations: ExecutiveCitedLine[],
): ExecutiveCitedLine[] {
  const { exposure } = analysis;
  const out = [...observations];
  const hubN = exposure.dependencyHubs.length;
  out.push({
    id: "conc:dependency_hubs",
    text: normalizeOperationalText(
      hubN > 0
        ? `${hubN} dependency hub${hubN === 1 ? "" : "s"} concentrate inbound operational links — sequencing and ownership clarity reduce queue risk.`
        : "No dependency hubs are flagged in this slice; fan-in may still emerge as edges are completed.",
    ),
    sources: [`exposure:dependencyHubs=${hubN}`],
  });
  out.push({
    id: "conc:vendor_concentration_flag",
    text: normalizeOperationalText(
      exposure.highVendorConcentration
        ? "Vendor concentration is elevated in the exposure snapshot — external calendars synchronize more teams."
        : "Vendor concentration is not flagged as acute in the current exposure snapshot.",
    ),
    sources: [`exposure:highVendorConcentration=${exposure.highVendorConcentration}`],
  });
  return out
    .filter((x, i, a) => a.findIndex((y) => y.text === x.text) === i)
    .slice(0, 8);
}

function coordinationLines(
  analysis: OrganizationalRiskAnalysis,
  simulations: readonly SimulationRunResult[],
  observations: ExecutiveCitedLine[],
): ExecutiveCitedLine[] {
  const out = [...observations];
  if (simulations.length > 0) {
    let sumOps = 0;
    let sumStrain = 0;
    for (const r of simulations) {
      sumOps += r.impact.operations;
      sumStrain += r.operationalPropagation.operationalStrainIndex;
    }
    const n = simulations.length;
    const meanOps = Math.round((sumOps / n) * 100) / 100;
    const meanStrain = Math.round((sumStrain / n) * 100) / 100;
    out.push({
      id: "coord:mean_operations_impact",
      text: normalizeOperationalText(
        `Across ${n} simulation${n === 1 ? "" : "s"}, mean modeled operations impact is ${meanOps}/5 — a coordination load signal, not a service desk forecast.`,
      ),
      sources: [`sim:meanOperations=${meanOps}`, `sim:count=${n}`],
    });
    out.push({
      id: "coord:mean_strain_index",
      text: normalizeOperationalText(
        `Mean operational strain index after propagation is ${meanStrain}/5, volume-weighted on the graph as modeled.`,
      ),
      sources: [`sim:meanStrainIndex=${meanStrain}`],
    });
  }
  const wf = analysis.graph.nodes.filter((x) => x.kind === "workflow").length;
  out.push({
    id: "coord:workflow_slice",
    text: normalizeOperationalText(
      wf > 0
        ? `${wf} workflow node${wf === 1 ? "" : "s"} are modeled — hand-offs add verification load when upstream elements pause.`
        : "Workflow nodes are sparse; coordination strain may be understated until hand-offs are modeled.",
    ),
    sources: [`graph:workflowNodes=${wf}`],
  });
  return out
    .filter((x, i, a) => a.findIndex((y) => y.text === x.text) === i)
    .slice(0, 10);
}

function recoveryConfidenceLines(
  analysis: OrganizationalRiskAnalysis,
  simulations: readonly SimulationRunResult[],
): ExecutiveCitedLine[] {
  const raw = priRaw(analysis, "recovery_confidence");
  const band =
    raw < 28
      ? "reads favorable"
      : raw < 48
        ? "reads moderate"
        : raw < 68
          ? "reads pressured"
          : "reads stretched";
  const lines: ExecutiveCitedLine[] = [
    {
      id: "recv:pri_recovery_confidence",
      text: normalizeOperationalText(
        `Prepared risk sub-index “recovery confidence” raw ${raw}/100 ${band} — higher raw values mean less modeled proof on restore paths.`,
      ),
      sources: [`pri:recovery_confidence:raw=${raw}`],
    },
  ];
  if (simulations.length > 0) {
    let sum = 0;
    for (const r of simulations) {
      sum += r.impact.recovery;
    }
    const meanRec = Math.round((sum / simulations.length) * 100) / 100;
    lines.push({
      id: "recv:mean_scenario_recovery_impact",
      text: normalizeOperationalText(
        `Mean recovery impact dimension across simulations is ${meanRec}/5 — it describes modeled pause length, not data loss.`,
      ),
      sources: [`sim:meanRecoveryImpact=${meanRec}`, `sim:count=${simulations.length}`],
    });
  }
  return lines;
}

function weaknessLines(simulations: readonly SimulationRunResult[]): ExecutiveCitedLine[] {
  const map = new Map<
    string,
    { title: string; detail: string; severity: number }
  >();
  for (const run of simulations) {
    for (const w of run.weaknesses) {
      const prev = map.get(w.key);
      if (!prev || w.severity > prev.severity) {
        map.set(w.key, { title: w.title, detail: w.detail, severity: w.severity });
      }
    }
  }
  return [...map.entries()]
    .sort((a, b) => b[1].severity - a[1].severity || a[0].localeCompare(b[0]))
    .slice(0, 10)
    .map(([key, v]) => ({
      id: `weak:${key}`,
      text: normalizeOperationalText(`${v.title}: ${v.detail}`),
      sources: [`weakness:${key}`, `weakness:severity=${v.severity}`],
    }));
}

function simulationLines(simulations: readonly SimulationRunResult[]): ExecutiveSimulationLine[] {
  const sorted = [...simulations].sort(
    (a, b) => b.blastRadius.score - a.blastRadius.score || a.title.localeCompare(b.title),
  );
  return sorted.slice(0, 6).map((r) => ({
    scenarioId: r.scenarioId,
    title: r.title,
    oneLine: normalizeOperationalText(
      `Blast ${r.blastRadius.score}/100; strain ${r.operationalPropagation.operationalStrainIndex.toFixed(2)}/5; ${r.operationalPropagation.affectedNodeIds.length} elements in propagation scope.`,
    ),
    sources: [
      `sim:${r.scenarioId}:blast=${r.blastRadius.score}`,
      `sim:${r.scenarioId}:strain=${r.operationalPropagation.operationalStrainIndex.toFixed(2)}`,
    ],
  }));
}

export type BuildExecutiveIntelligenceInput = {
  organizationId: string;
  organizationName: string;
  analysis: OrganizationalRiskAnalysis;
  simulations: readonly SimulationRunResult[];
};

export function buildExecutiveIntelligenceBriefing(
  input: BuildExecutiveIntelligenceInput,
): ExecutiveIntelligenceBriefing {
  const { analysis, simulations } = input;
  const generatedAt = new Date().toISOString();
  const orgIntel = composeOrganizationOperationalIntelligence(analysis, simulations);
  const pri = analysis.scores.preparedRiskIndex;
  const index = analysis.scores.organizationalRiskIndex;

  const topContributor = [...pri.subcategories].sort(
    (a, b) => b.weightedContribution - a.weightedContribution,
  )[0];

  const scenarioPriorityThemes = buildExecutivePriorityThemes(simulations);

  const concentrationObs = orgIntel.observationEngine.observations
    .filter((o) => CONCENTRATION_CATEGORIES.has(o.category))
    .map((o) => toCitedLine({ id: o.id, statement: o.statement, sources: o.sources }));
  const coordinationObs = orgIntel.observationEngine.observations
    .filter((o) => COORDINATION_CATEGORIES.has(o.category))
    .map((o) => toCitedLine({ id: o.id, statement: o.statement, sources: o.sources }));

  const concentrationObservations = concentrationLines(analysis, concentrationObs);
  const coordinationStrainIndicators = coordinationLines(analysis, simulations, coordinationObs);
  const recoveryConfidenceIndicators = recoveryConfidenceLines(analysis, simulations);
  const structuralWeaknessInterpretation = weaknessLines(simulations);

  const perScenario = simulationLines(simulations);
  const meanBlast =
    simulations.length > 0
      ? Math.round(
          (simulations.reduce((a, r) => a + r.blastRadius.score, 0) / simulations.length) * 10,
        ) / 10
      : 0;
  const simulationOverview = normalizeOperationalText(
    simulations.length === 0
      ? "No simulations were available to cross-check propagation — run the suite when the graph is ready."
      : `${simulations.length} scenarios executed; mean modeled blast score ${meanBlast}/100. Read peaks alongside dependency concentration, not as standalone risk scores.`,
  );

  const priorityRecommendations = buildExecutivePriorityRecommendations(
    simulations,
    orgIntel.observationEngine.observations,
  );

  const topRem = priorityRecommendations.filter((r) => r.kind === "remediation").slice(0, 3);
  const stabilizationFraming = normalizeOperationalText(
    topRem.length > 0
      ? `Stabilization follows ordinary resilience sequencing: shorten parallel unknowns on ${topRem
          .map((r) => r.title)
          .join(", ")}, then widen assurance work once throughput is predictable.`
      : "Stabilization begins with the highest-ranked observation or remediation once simulations produce ranked actions.",
  );
  const nextSteps = [
    ...topRem.map((r) => `Assign an owner and date to: ${r.title}.`),
    "Revisit assumptions after graph updates — this briefing is regenerated deterministically from the same inputs.",
    "Use scenario applicability notes to close modeling gaps before expanding scenario breadth.",
  ];

  const supportingLines = [
    ...scenarioPriorityThemes.slice(0, 2),
    orgIntel.structural.summary.length > 220
      ? `${orgIntel.structural.summary.slice(0, 217)}…`
      : orgIntel.structural.summary,
  ].map((s) => normalizeOperationalText(s));

  return {
    schemaVersion: "1",
    generatedAt,
    organizationId: input.organizationId,
    organizationName: input.organizationName.trim() || "Organization",
    preparedRiskIndex: index,
    executiveSummary: {
      headline: normalizeOperationalText(
        `Prepared risk index ${index}/100. Largest weighted contributor: ${topContributor?.label ?? "n/a"} (contribution ${topContributor ? topContributor.weightedContribution.toFixed(1) : "0"}).`,
      ),
      supportingLines,
      sources: [
        `pri:overall=${index}`,
        `pri:topContributor=${topContributor?.id ?? "none"}`,
        `pri:weightsVersion=${pri.weightsVersion}`,
      ],
    },
    operationalPosture: {
      statement: executiveRiskPostureStatement(index),
      sources: [`pri:organizationalRiskIndex=${index}`],
    },
    concentrationObservations,
    resilienceOrientation: {
      statement: executiveResilienceOrientationStatement(analysis.exposure),
      offsetHighlights: pri.resilienceOffsets.slice(0, 4),
      sources: [
        `exposure:privilegedAccessRisk=${analysis.exposure.privilegedAccessRisk}`,
        `exposure:highVendorConcentration=${analysis.exposure.highVendorConcentration}`,
        `pri:resilienceOffsets=${pri.resilienceOffsets.length}`,
      ],
    },
    coordinationStrainIndicators,
    recoveryConfidenceIndicators,
    scenarioPriorityThemes,
    simulationSynthesis: {
      overview: simulationOverview,
      perScenario,
      sources: [`sim:count=${simulations.length}`, `sim:meanBlast=${meanBlast}`],
    },
    priorityRecommendations,
    structuralWeaknessInterpretation,
    operationalStabilizationFraming: {
      framing: stabilizationFraming,
      nextSteps,
      sources: topRem.flatMap((r) => r.sources),
    },
    organizationIntelligence: orgIntel,
  };
}
