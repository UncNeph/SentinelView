import "server-only";

import { analyzeOrganizationalRisk } from "@/services/risk-engine/analyze-organization";
import { recomputeOrganizationalRiskAnalysis } from "@/services/risk-engine/recompute-analysis";
import { applyPlanningHypothesis } from "@/services/strategic-planning/planning-perturbations";
import { buildRemediationPrioritizationBundle } from "@/services/remediation-prioritization/build-prioritization-bundle";
import { runAllScenarioSimulationsWithAnalysis } from "@/services/simulation-engine/run-simulation";
import { SCENARIO_TEMPLATES } from "@/services/simulation-engine/templates/scenario-templates";

import { normalizeOperationalText } from "@/services/explainability/text";

import type { OrganizationalRiskAnalysis } from "@/services/risk-engine/analyze-organization";
import type { PreparedRiskSubcategoryId } from "@/types/prepared-risk-index";
import type {
  PlanningWorkspaceHypothesisResult,
  PortfolioScoreDelta,
  ScenarioPlanningComparisonRow,
  StrategicPlanningWorkspace,
} from "@/types/strategic-planning";
import { PLANNING_HYPOTHESIS_CATALOG } from "@/types/strategic-planning";
import type { SimulationRunResult } from "@/types/simulation";

function findRun(
  results: readonly SimulationRunResult[],
  scenarioId: SimulationRunResult["scenarioId"],
): SimulationRunResult | null {
  return results.find((r) => r.scenarioId === scenarioId) ?? null;
}

function meanBlast(results: readonly SimulationRunResult[]): number | null {
  if (results.length === 0) return null;
  return Math.round(results.reduce((a, r) => a + r.blastRadius.score, 0) / results.length);
}

function meanStrain(results: readonly SimulationRunResult[]): number | null {
  if (results.length === 0) return null;
  const v =
    results.reduce((a, r) => a + r.operationalPropagation.operationalStrainIndex, 0) /
    results.length;
  return Math.round(v * 10) / 10;
}

function buildPortfolioDelta(
  baseline: OrganizationalRiskAnalysis,
  planned: OrganizationalRiskAnalysis,
): PortfolioScoreDelta {
  const bPri = baseline.scores.organizationalRiskIndex;
  const pPri = planned.scores.organizationalRiskIndex;
  const bOverall = baseline.scores.preparedRiskIndex.overallScore;
  const pOverall = planned.scores.preparedRiskIndex.overallScore;

  const moves: Array<PortfolioScoreDelta["subcategoryMoves"][number]> = [];
  const ids = baseline.scores.preparedRiskIndex.subcategories.map((s) => s.id);
  for (const id of ids) {
    const br = baseline.scores.preparedRiskIndex.subcategories.find((s) => s.id === id)!;
    const pr = planned.scores.preparedRiskIndex.subcategories.find((s) => s.id === id)!;
    const d = pr.rawScore - br.rawScore;
    if (d !== 0) {
      moves.push({
        id: id as PreparedRiskSubcategoryId,
        label: br.label,
        baselineRaw: br.rawScore,
        plannedRaw: pr.rawScore,
        delta: d,
      });
    }
  }
  moves.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta) || a.id.localeCompare(b.id));

  return {
    organizationalRiskIndex: { baseline: bPri, planned: pPri, delta: pPri - bPri },
    preparedRiskOverall: { baseline: bOverall, planned: pOverall, delta: pOverall - bOverall },
    subcategoryMoves: moves.slice(0, 8),
  };
}

function buildScenarioComparisons(
  baselineResults: readonly SimulationRunResult[],
  plannedResults: readonly SimulationRunResult[],
): ScenarioPlanningComparisonRow[] {
  const rows: ScenarioPlanningComparisonRow[] = [];

  for (const tmpl of SCENARIO_TEMPLATES) {
    const b = findRun(baselineResults, tmpl.id);
    const p = findRun(plannedResults, tmpl.id);
    const baselineApplicable = Boolean(b);
    const plannedApplicable = Boolean(p);
    const blastDelta = b && p ? p.blastRadius.score - b.blastRadius.score : null;
    const strainDelta =
      b && p
        ? Math.round(
            (p.operationalPropagation.operationalStrainIndex -
              b.operationalPropagation.operationalStrainIndex) *
              10,
          ) / 10
        : null;

    let explainLine = "";
    if (!baselineApplicable && !plannedApplicable) {
      explainLine = normalizeOperationalText(
        `${tmpl.title}: not applicable in either slice under current gates.`,
      );
    } else if (baselineApplicable && !plannedApplicable) {
      explainLine = normalizeOperationalText(
        `${tmpl.title}: applicable in baseline only after the modeled edit — review applicability narratives.`,
      );
    } else if (!baselineApplicable && plannedApplicable) {
      explainLine = normalizeOperationalText(
        `${tmpl.title}: applicable only in the planned slice — the edit unlocked this template gate.`,
      );
    } else if (b && p) {
      const bd = blastDelta ?? 0;
      const sd = strainDelta ?? 0;
      explainLine = normalizeOperationalText(
        `${tmpl.title}: blast ${b.blastRadius.score}→${p.blastRadius.score} (${bd >= 0 ? "+" : ""}${bd}); strain ${b.operationalPropagation.operationalStrainIndex}→${p.operationalPropagation.operationalStrainIndex} (${sd >= 0 ? "+" : ""}${sd}).`,
      );
    }

    rows.push({
      scenarioId: tmpl.id,
      title: tmpl.title,
      baselineBlast: b?.blastRadius.score ?? null,
      plannedBlast: p?.blastRadius.score ?? null,
      blastDelta,
      baselineStrain: b ? b.operationalPropagation.operationalStrainIndex : null,
      plannedStrain: p ? p.operationalPropagation.operationalStrainIndex : null,
      strainDelta,
      baselineApplicable,
      plannedApplicable,
      explainLine,
    });
  }

  return rows;
}

function topRemediationTitles(
  analysis: OrganizationalRiskAnalysis,
  runs: readonly SimulationRunResult[],
  organizationId: string,
): readonly string[] {
  const bundle = buildRemediationPrioritizationBundle({
    organizationId,
    analysis,
    simulationRuns: runs,
  });
  return bundle.entries.slice(0, 6).map((e) => e.title);
}

export async function buildStrategicPlanningWorkspace(
  organizationId: string,
): Promise<StrategicPlanningWorkspace | null> {
  const baseline = await analyzeOrganizationalRisk(organizationId);
  if (!baseline) return null;

  const baselineSuite = runAllScenarioSimulationsWithAnalysis(baseline);
  const baselineTitles = topRemediationTitles(
    baseline,
    baselineSuite.results,
    organizationId,
  );

  const hypotheses: PlanningWorkspaceHypothesisResult[] = [];

  for (const def of PLANNING_HYPOTHESIS_CATALOG) {
    const { graph: perturbedGraph, modeledChanges } = applyPlanningHypothesis(
      def.id,
      baseline.graph,
    );
    const plannedAnalysis = recomputeOrganizationalRiskAnalysis(perturbedGraph);
    const plannedSuite = runAllScenarioSimulationsWithAnalysis(plannedAnalysis);
    const portfolio = buildPortfolioDelta(baseline, plannedAnalysis);
    const scenarioComparisons = buildScenarioComparisons(
      baselineSuite.results,
      plannedSuite.results,
    );
    const plannedTitles = topRemediationTitles(
      plannedAnalysis,
      plannedSuite.results,
      organizationId,
    );

    let note = "";
    if (baselineTitles.join("|") === plannedTitles.join("|")) {
      note =
        "Top remediation titles unchanged at this truncation — deltas are concentrated in blast/strain and PRI contributors rather than rank order.";
    } else {
      note =
        "Remediation ranking order shifted under the planned graph — compare titles alongside scenario deltas.";
    }

    hypotheses.push({
      hypothesis: def,
      modeledChanges,
      portfolio,
      scenarioComparisons,
      remediationPathways: {
        baselineTopTitles: baselineTitles,
        plannedTopTitles: plannedTitles,
        note,
      },
    });
  }

  return {
    schemaVersion: "1",
    generatedAt: new Date().toISOString(),
    organizationId,
    disclaimers: [
      "Planned graphs are ephemeral sensitivity edits for exploration only — your stored organization profile and graph are not modified.",
      "Outcomes are model-relative reruns of the same deterministic templates, not forecasts of real-world incident reduction.",
      "This workspace is not an AI planner and does not generate novel remediation programs beyond the engine’s ranked outputs.",
    ],
    methodologyNote:
      "Each hypothesis applies a single, documented structural or attribute adjustment, recomputes Prepared Risk Index inputs, and reruns the full scenario template suite in memory.",
    baseline: {
      organizationalRiskIndex: baseline.scores.organizationalRiskIndex,
      preparedRiskOverall: baseline.scores.preparedRiskIndex.overallScore,
      privilegedAccessRisk: baseline.exposure.privilegedAccessRisk,
      highVendorConcentration: baseline.exposure.highVendorConcentration,
      dependencyHubCount: baseline.exposure.dependencyHubs.length,
      scenarioRunCount: baselineSuite.results.length,
      meanBlastRadius: meanBlast(baselineSuite.results),
      meanStrainIndex: meanStrain(baselineSuite.results),
    },
    hypotheses,
  };
}
