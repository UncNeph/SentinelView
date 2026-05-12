import type { SimulationContext } from "@/services/simulation-engine/context";
import { weaknessesMatching } from "@/services/simulation-engine/weaknesses";

import type { ApplicabilityRule, ApplicabilitySpec } from "@/types/scenario-framework";
import type { WeaknessSignal } from "@/types/simulation";

function evaluateRule(
  rule: ApplicabilityRule,
  ctx: SimulationContext,
  weaknesses: readonly WeaknessSignal[],
): boolean {
  switch (rule.kind) {
    case "min_modeled_users":
      return ctx.derived.userNodes.length >= rule.min;
    case "weakness_any_or_identity_posture": {
      const m = weaknessesMatching(weaknesses, [...rule.weaknessKeys]);
      return m.length > 0 || (rule.orWeakIdentityPosture && ctx.derived.weakIdentityPosture);
    }
    case "has_identity_or_erp_or_backup_stress":
      return (
        Boolean(ctx.derived.identitySystemId) ||
        Boolean(ctx.derived.erpSystemId) ||
        ctx.derived.backupFragility !== "low"
      );
    case "has_modeled_vendor":
      return ctx.derived.vendorNodes.length > 0;
    case "backup_stress_or_weakness": {
      const m = weaknessesMatching(weaknesses, [...rule.weaknessKeys]);
      return m.length > 0 || ctx.derived.backupFragility !== "low";
    }
    case "privileged_risk_or_weakness": {
      const m = weaknessesMatching(weaknesses, [...rule.weaknessKeys]);
      const pr = ctx.analysis.exposure.privilegedAccessRisk;
      return m.length > 0 || pr === "high";
    }
    default:
      return false;
  }
}

export function evaluateApplicability(
  spec: ApplicabilitySpec,
  ctx: SimulationContext,
  weaknesses: readonly WeaknessSignal[],
): { ok: boolean; narrative: string } {
  const results = spec.rules.map((r) => ({
    pass: evaluateRule(r, ctx, weaknesses),
    passNarrative: "passNarrative" in r ? r.passNarrative : "",
    failNarrative: "failNarrative" in r ? r.failNarrative : "",
  }));

  if (spec.mode === "all") {
    const ok = results.every((x) => x.pass);
    if (ok) {
      return {
        ok: true,
        narrative: results.map((x) => x.passNarrative).filter(Boolean)[0] ?? "",
      };
    }
    const firstFail = results.find((x) => !x.pass);
    return { ok: false, narrative: firstFail?.failNarrative ?? "Scenario is not applicable in this model slice." };
  }

  const anyPass = results.some((x) => x.pass);
  if (anyPass) {
    const firstPass = results.find((x) => x.pass);
    return {
      ok: true,
      narrative: firstPass?.passNarrative ?? "",
    };
  }
  return {
    ok: false,
    narrative: results.map((x) => x.failNarrative).filter(Boolean)[0] ?? "Scenario is not applicable.",
  };
}
