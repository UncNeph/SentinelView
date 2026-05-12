import "server-only";

import { analyzeOrganizationalRisk } from "@/services/risk-engine/analyze-organization";
import { buildPlaybackAuthoringHints } from "@/services/scenario-authoring/build-playback-authoring-hints";
import { evaluateScoringHooks } from "@/services/scenario-authoring/scoring-hooks";
import { validateOperationalScenarioDefinition } from "@/services/scenario-authoring/validate-scenario-definition";
import { buildSimulationContext } from "@/services/simulation-engine/context";
import {
  buildCascadingImpactSummary,
} from "@/services/simulation-engine/cascading-impact";
import { computeOperationalPropagation } from "@/services/simulation-engine/operational-propagation";
import { composeOperationalImpact } from "@/services/simulation-engine/operational-impact";
import { rankRemediations } from "@/services/simulation-engine/remediation-priority";
import { evaluateApplicability } from "@/services/simulation-engine/scenario-framework/applicability";
import { compileOperationalScenario } from "@/services/simulation-engine/scenario-framework/compile-scenario-definition";
import type { ScenarioTemplate } from "@/services/simulation-engine/templates/template-contract";
import {
  getScenarioTemplate,
  SCENARIO_TEMPLATES,
} from "@/services/simulation-engine/templates/scenario-templates";
import { identifyWeaknesses } from "@/services/simulation-engine/weaknesses";

import type { OrganizationalRiskAnalysis } from "@/services/risk-engine/analyze-organization";
import type { SimulationContext } from "@/services/simulation-engine/context";
import type { OperationalScenarioDefinition } from "@/types/scenario-framework";
import type {
  ScenarioTemplateId,
  SimulationRunResult,
} from "@/types/simulation";

export type SimulationOutcome =
  | { ok: true; result: SimulationRunResult }
  | { ok: false; scenarioId: ScenarioTemplateId; reason: string };

function executeScenarioFromDefinition(
  ctx: SimulationContext,
  template: ScenarioTemplate,
  failureScenarioId: ScenarioTemplateId,
): SimulationOutcome {
  const weaknesses = identifyWeaknesses(ctx);
  const gate = evaluateApplicability(template.applicability, ctx, weaknesses);
  if (!gate.ok) {
    return { ok: false, scenarioId: failureScenarioId, reason: gate.narrative };
  }

  const plan = compileOperationalScenario(template, ctx, weaknesses);
  const operationalPropagationBase = computeOperationalPropagation(ctx, plan.seeds);
  const bias = template.blastWeighting.additiveBias ?? 0;
  const operationalPropagation =
    bias === 0
      ? operationalPropagationBase
      : {
          ...operationalPropagationBase,
          blastRadius: {
            ...operationalPropagationBase.blastRadius,
            score: Math.min(
              100,
              Math.max(0, operationalPropagationBase.blastRadius.score + bias),
            ),
            summary: [
              operationalPropagationBase.blastRadius.summary,
              `Scenario blast planning bias applied: ${bias >= 0 ? "+" : ""}${bias} point(s) from authoring weighting.`,
            ]
              .join(" ")
              .replace(/\s+/g, " ")
              .trim(),
          },
          explanation: {
            ...operationalPropagationBase.explanation,
            finalBlastRationale: [
              operationalPropagationBase.explanation.finalBlastRationale,
              `Authoring bias adjusted the executive blast score by ${bias >= 0 ? "+" : ""}${bias} after engine propagation.`,
            ]
              .join(" ")
              .replace(/\s+/g, " ")
              .trim(),
          },
        };
  const cascading = buildCascadingImpactSummary(ctx, operationalPropagation);
  const blastRadius = operationalPropagation.blastRadius;
  const impact = composeOperationalImpact(
    {
      base: plan.impact.base,
      stressFactor: plan.impact.stressFactor,
    },
    plan.escalation,
    ctx.analysis.exposure,
  );

  const remediations = rankRemediations(
    plan.remediations.map((item) => ({
      rank: 0,
      title: item.title,
      rationale: item.rationale,
      category: item.category,
      targetNodeIds: item.targetNodeIds,
      priorityScore: item.priorityScore,
    })),
  );

  const executiveSummary = [
    plan.executive.headline,
    gate.narrative,
    `Operational intensity — delivery: ${impact.operations}/5, revenue: ${impact.revenue}/5, compliance: ${impact.compliance}/5, recovery: ${impact.recovery}/5.`,
    `Modeled blast radius score: ${blastRadius.score}/100 across ${blastRadius.affectedCount} nodes.`,
    plan.executive.closing,
  ]
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();

  const planSlice = {
    seeds: plan.seeds,
    impact: plan.impact,
    remediations: plan.remediations,
  };
  const postHooks = evaluateScoringHooks(
    template.scoringHooks,
    "post_propagation",
    ctx,
    planSlice,
    weaknesses,
    operationalPropagation,
  );
  const priorSnapshots = plan.trace.scoringHookSnapshots ?? [];
  const mergedSnapshots = [...priorSnapshots, ...postHooks].sort((a, b) =>
    `${a.hookId}:${a.kind}`.localeCompare(`${b.hookId}:${b.kind}`),
  );
  const trace = {
    ...plan.trace,
    scoringHookSnapshots: mergedSnapshots.length ? mergedSnapshots : undefined,
  };
  const playbackAuthoringHints = buildPlaybackAuthoringHints(template);

  const result: SimulationRunResult = {
    schemaVersion: "1",
    scenarioId: template.id,
    title: template.title,
    category: template.category,
    organizationId: ctx.organizationId,
    runAt: new Date().toISOString(),
    applicabilityNarrative: gate.narrative,
    weaknesses,
    escalation: plan.escalation,
    impact,
    cascading,
    blastRadius,
    operationalPropagation,
    remediations,
    executiveSummary,
    scenarioExecutionTrace: trace,
    playbackAuthoringHints,
  };

  return { ok: true, result };
}

function executeScenario(
  ctx: SimulationContext,
  scenarioId: ScenarioTemplateId,
): SimulationOutcome {
  const template = getScenarioTemplate(scenarioId);
  if (!template) {
    return { ok: false, scenarioId, reason: "Unknown scenario template." };
  }
  return executeScenarioFromDefinition(ctx, template, scenarioId);
}

/**
 * Run a fully materialized scenario definition (for example after `composeScenarioDefinition`)
 * without registering it in the static template map — still uses the same deterministic engine.
 */
export async function runScenarioDefinitionSimulation(
  organizationId: string,
  definition: OperationalScenarioDefinition,
): Promise<SimulationOutcome | null> {
  const analysis = await analyzeOrganizationalRisk(organizationId);
  if (!analysis) {
    return null;
  }
  const validated = validateOperationalScenarioDefinition(definition);
  if (!validated.ok) {
    return {
      ok: false,
      scenarioId: definition.id,
      reason: validated.issues.map((i) => `${i.path}: ${i.message}`).join(" "),
    };
  }
  const ctx = buildSimulationContext(analysis);
  return executeScenarioFromDefinition(ctx, definition, definition.id);
}

export async function runScenarioSimulation(
  organizationId: string,
  scenarioId: ScenarioTemplateId,
): Promise<SimulationOutcome | null> {
  const analysis = await analyzeOrganizationalRisk(organizationId);
  if (!analysis) {
    return null;
  }
  const ctx = buildSimulationContext(analysis);
  return executeScenario(ctx, scenarioId);
}

export type SimulationSuiteBundle = {
  context: SimulationContext;
  results: SimulationRunResult[];
  skipped: Array<{ scenarioId: ScenarioTemplateId; reason: string }>;
};

/**
 * Deterministic suite run against an in-memory analysis (e.g. planning counterfactuals).
 * Does not read from persistence beyond what is already in `analysis.graph`.
 */
export function runAllScenarioSimulationsWithAnalysis(
  analysis: OrganizationalRiskAnalysis,
): SimulationSuiteBundle {
  const ctx = buildSimulationContext(analysis);
  const results: SimulationRunResult[] = [];
  const skipped: Array<{ scenarioId: ScenarioTemplateId; reason: string }> = [];

  for (const template of SCENARIO_TEMPLATES) {
    const outcome = executeScenario(ctx, template.id);
    if (outcome.ok) {
      results.push(outcome.result);
    } else {
      skipped.push({ scenarioId: outcome.scenarioId, reason: outcome.reason });
    }
  }

  results.sort((a, b) => a.scenarioId.localeCompare(b.scenarioId));

  return { context: ctx, results, skipped };
}

export async function runAllScenarioSimulations(
  organizationId: string,
): Promise<SimulationSuiteBundle> {
  const analysis = await analyzeOrganizationalRisk(organizationId);
  if (!analysis) {
    throw new Error("Organization context could not be loaded.");
  }
  return runAllScenarioSimulationsWithAnalysis(analysis);
}
