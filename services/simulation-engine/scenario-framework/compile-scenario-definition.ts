import type { SimulationContext } from "@/services/simulation-engine/context";
import { evaluateScoringHooks } from "@/services/scenario-authoring/scoring-hooks";
import { evaluateApplicability } from "@/services/simulation-engine/scenario-framework/applicability";
import { resolveAffected } from "@/services/simulation-engine/scenario-framework/context-roles";
import { composeNarrative } from "@/services/simulation-engine/scenario-framework/narrative";
import { resolveAllOrigins } from "@/services/simulation-engine/scenario-framework/origins";

import type {
  CompiledScenarioPlan,
  OperationalScenarioDefinition,
  ResilienceModifierSpec,
  ScenarioExecutionTrace,
} from "@/types/scenario-framework";
import type { WeaknessSignal } from "@/types/simulation";

function modifierMatches(
  when: ResilienceModifierSpec["when"],
  ctx: SimulationContext,
): boolean {
  switch (when) {
    case "weak_identity_posture":
      return ctx.derived.weakIdentityPosture;
    case "high_vendor_concentration":
      return ctx.analysis.exposure.highVendorConcentration;
    case "backup_fragility_high":
      return ctx.derived.backupFragility === "high";
    case "privileged_access_high":
      return ctx.analysis.exposure.privilegedAccessRisk === "high";
    default:
      return false;
  }
}

/**
 * Deterministic compile: structured operational scenario → executable plan + trace.
 * Applicability should be evaluated separately before calling compile.
 */
export function compileOperationalScenario(
  def: OperationalScenarioDefinition,
  ctx: SimulationContext,
  weaknesses: readonly WeaknessSignal[],
): CompiledScenarioPlan {
  const applicability = evaluateApplicability(def.applicability, ctx, weaknesses);
  const { seeds, explained: originExplained } = resolveAllOrigins(ctx, def.originPoints);

  let stressFactor = def.impact.stressFactorBase;
  const resilienceApplied: string[] = [];
  for (const m of def.resilienceModifiers) {
    if (modifierMatches(m.when, ctx)) {
      stressFactor *= m.stressFactor;
      resilienceApplied.push(
        `Structural strain modifier “${m.id}” applied (×${m.stressFactor}) when ${m.when.replace(/_/g, " ")}.`,
      );
    }
  }
  stressFactor = Math.round(stressFactor * 1000) / 1000;

  const escalation = def.escalationStages.map((stage) => ({
    order: stage.order,
    title: stage.title,
    narrative: composeNarrative(stage.narrative, ctx, seeds),
    mechanism: stage.mechanism,
    affectedNodeIds: resolveAffected(ctx, stage.affected, seeds),
  }));

  const remediations = def.mitigationOpportunities.map((m) => ({
    title: m.title,
    rationale: m.rationale,
    category: m.category,
    targetNodeIds: resolveAffected(ctx, { type: "roles", roles: m.targetRoles }, seeds),
    priorityScore: m.priorityScore,
  }));

  const propagationAuthoringNotes: string[] = [];
  const hints = def.propagation.engineHints;
  if (hints?.depthNarrativeStyle) {
    propagationAuthoringNotes.push(
      `Propagation depth narrative style: ${hints.depthNarrativeStyle} (authoring metadata — engine uses shared hop expansion).`,
    );
  }
  if (hints?.catalogLabel) {
    propagationAuthoringNotes.push(`Catalog label: ${hints.catalogLabel}.`);
  }

  const recoveryAssumptionLines =
    def.recoveryAssumptions?.map(
      (a) =>
        `${a.id}: RTO ${a.rtoClass}, RPO ${a.rpoClass} — ${a.narrative}`,
    ) ?? [];

  const planSlice = {
    seeds,
    impact: {
      base: { ...def.impact.base },
      stressFactor,
    },
    remediations,
  };

  const compileHooks = evaluateScoringHooks(def.scoringHooks, "compile", ctx, planSlice, weaknesses);

  const trace: ScenarioExecutionTrace = {
    schemaVersion: "1",
    scenarioId: def.id,
    triggerSummary: applicability.narrative,
    originExplained,
    propagationSummary: def.propagation.summary,
    propagationAuthoringNotes: propagationAuthoringNotes.length ? propagationAuthoringNotes : undefined,
    amplificationAuthoring: def.amplificationRules?.length ? [...def.amplificationRules] : undefined,
    escalationConditionNotes: def.escalationStages.map(
      (s) => `Stage ${s.order}: ${s.title} (${s.mechanism.replace(/_/g, " ")})`,
    ),
    strainCategories: [...def.operationalStrainCategories],
    resilienceApplied,
    blastWeightingNotes: [...def.blastWeighting.notes],
    blastPlanningBias: def.blastWeighting.additiveBias,
    recoveryPathwaySummaries: def.recoveryPathways.map(
      (p) => `${p.title} — ${p.description}`,
    ),
    recoveryAssumptionLines: recoveryAssumptionLines.length ? recoveryAssumptionLines : undefined,
    mitigationThemes: def.mitigationOpportunities.map((m) => m.title),
    scoringHookSnapshots: compileHooks.length ? compileHooks : undefined,
    leadershipFraming: { ...def.leadership },
  };

  return {
    seeds,
    escalation,
    impact: {
      base: { ...def.impact.base },
      stressFactor,
    },
    remediations,
    executive: { ...def.leadership },
    trace,
  };
}

/** Convenience: applicability + compile in one call for tools that need a single entry point */
export function tryCompileOperationalScenario(
  def: OperationalScenarioDefinition,
  ctx: SimulationContext,
  weaknesses: readonly WeaknessSignal[],
): { ok: true; plan: CompiledScenarioPlan } | { ok: false; reason: string } {
  const gate = evaluateApplicability(def.applicability, ctx, weaknesses);
  if (!gate.ok) {
    return { ok: false, reason: gate.narrative };
  }
  return { ok: true, plan: compileOperationalScenario(def, ctx, weaknesses) };
}
