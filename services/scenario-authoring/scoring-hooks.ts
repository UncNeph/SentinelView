import type { SimulationContext } from "@/services/simulation-engine/context";

import type { CompiledScenarioPlan, ScoringHookKind, ScoringHookSpec } from "@/types/scenario-framework";

export type ScoringPlanSlice = Pick<CompiledScenarioPlan, "seeds" | "impact" | "remediations">;
import type { OperationalPropagationResult } from "@/types/operational-propagation";
import type { WeaknessSignal } from "@/types/simulation";

export type ScoringHookSnapshot = {
  hookId: string;
  kind: ScoringHookKind;
  value: number;
  rationale: string;
};

function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

function seedSet(seeds: readonly string[]): Set<string> {
  return new Set(seeds);
}

function evaluateKindCompile(
  kind: ScoringHookKind,
  _ctx: SimulationContext,
  plan: ScoringPlanSlice,
  weaknesses: readonly WeaknessSignal[],
): { value: number; rationale: string } | null {
  const seeds = seedSet(plan.seeds);
  switch (kind) {
    case "stress_times_seed_count": {
      const v = round3(plan.impact.stressFactor * plan.seeds.length);
      return {
        value: v,
        rationale: `Structural stress factor ${plan.impact.stressFactor} × ${plan.seeds.length} anchor node(s) (compile-time coupling index).`,
      };
    }
    case "weakness_surface_score": {
      let sum = 0;
      for (const w of weaknesses) {
        if (w.relatedNodeIds.some((id) => seeds.has(id))) {
          sum += w.severity;
        }
      }
      return {
        value: sum,
        rationale: `Sum of modeled weakness severities (${sum}) touching scenario seeds — descriptive surface, not likelihood.`,
      };
    }
    case "blast_score":
    case "operational_strain_index":
      return null;
    case "remediation_headroom": {
      const n = plan.remediations.length;
      const v = Math.min(100, n * 12);
      return {
        value: v,
        rationale: `${n} mitigation theme(s) compiled — scaled to a 0–100 planning headroom index for dashboards.`,
      };
    }
    default:
      return null;
  }
}

function evaluateKindPost(
  kind: ScoringHookKind,
  _ctx: SimulationContext,
  plan: ScoringPlanSlice,
  weaknesses: readonly WeaknessSignal[],
  propagation: OperationalPropagationResult,
): { value: number; rationale: string } | null {
  const seeds = seedSet(plan.seeds);
  switch (kind) {
    case "blast_score":
      return {
        value: propagation.blastRadius.score,
        rationale: `Engine blast radius score after propagation (${propagation.blastRadius.score}/100) across ${propagation.blastRadius.affectedCount} nodes.`,
      };
    case "operational_strain_index":
      return {
        value: propagation.operationalStrainIndex,
        rationale: `Volume-weighted operational strain index ${propagation.operationalStrainIndex}/5 within ${propagation.maxDepth} dependency hops.`,
      };
    case "stress_times_seed_count":
    case "weakness_surface_score":
    case "remediation_headroom":
      return evaluateKindCompile(kind, _ctx, plan, weaknesses);
    default:
      return null;
  }
}

export function evaluateScoringHooks(
  specs: readonly ScoringHookSpec[] | undefined,
  phase: ScoringHookSpec["phase"],
  ctx: SimulationContext,
  plan: ScoringPlanSlice,
  weaknesses: readonly WeaknessSignal[],
  propagation?: OperationalPropagationResult,
): ScoringHookSnapshot[] {
  if (!specs?.length) return [];
  const out: ScoringHookSnapshot[] = [];
  for (const spec of specs) {
    if (spec.phase !== phase) continue;
    const ev =
      phase === "post_propagation" && propagation
        ? evaluateKindPost(spec.kind, ctx, plan, weaknesses, propagation)
        : phase === "compile"
          ? evaluateKindCompile(spec.kind, ctx, plan, weaknesses)
          : null;
    if (!ev) continue;
    out.push({
      hookId: spec.id,
      kind: spec.kind,
      value: ev.value,
      rationale: ev.rationale,
    });
  }
  return out.sort((a, b) => a.hookId.localeCompare(b.hookId));
}
