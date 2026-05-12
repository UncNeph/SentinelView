import type { OperationalScenarioDefinition } from "@/types/scenario-framework";

const IMPACT_KEYS = ["operations", "revenue", "compliance", "recovery"] as const;

export type ScenarioValidationIssue = { path: string; message: string };

export function validateOperationalScenarioDefinition(
  def: OperationalScenarioDefinition,
): { ok: true } | { ok: false; issues: ScenarioValidationIssue[] } {
  const issues: ScenarioValidationIssue[] = [];

  if (def.schemaVersion !== "1") {
    issues.push({ path: "schemaVersion", message: 'Only "1" is supported today.' });
  }
  if (!def.id?.trim()) {
    issues.push({ path: "id", message: "Scenario id is required." });
  }
  if (!def.title?.trim()) {
    issues.push({ path: "title", message: "Title is required." });
  }
  if (!def.description?.trim()) {
    issues.push({ path: "description", message: "Description is required." });
  }
  if (!def.originPoints?.length) {
    issues.push({ path: "originPoints", message: "At least one origin point is required." });
  }
  if (!def.escalationStages?.length) {
    issues.push({ path: "escalationStages", message: "At least one escalation stage is required." });
  }

  const orders = def.escalationStages.map((s) => s.order);
  if (new Set(orders).size !== orders.length) {
    issues.push({ path: "escalationStages.order", message: "Escalation stage orders must be unique." });
  }

  if (def.impact.stressFactorBase < 1) {
    issues.push({
      path: "impact.stressFactorBase",
      message: "stressFactorBase must be ≥ 1 (neutral amplification floor).",
    });
  }

  for (const k of IMPACT_KEYS) {
    const v = def.impact.base[k];
    if (v < 0 || v > 5 || !Number.isFinite(v)) {
      issues.push({
        path: `impact.base.${k}`,
        message: "Impact dimensions must be finite numbers between 0 and 5.",
      });
    }
  }

  const bias = def.blastWeighting.additiveBias;
  if (bias !== undefined && (!Number.isFinite(bias) || bias < -25 || bias > 25)) {
    issues.push({
      path: "blastWeighting.additiveBias",
      message: "additiveBias must be a finite number between -25 and 25.",
    });
  }

  const hookIds = new Set<string>();
  for (const h of def.scoringHooks ?? []) {
    if (hookIds.has(h.id)) {
      issues.push({ path: "scoringHooks", message: `Duplicate scoring hook id: ${h.id}` });
    }
    hookIds.add(h.id);
  }

  const pathwayIds = new Set(def.recoveryPathways.map((p) => p.id));
  for (const a of def.recoveryAssumptions ?? []) {
    for (const pid of a.pathwayIds) {
      if (!pathwayIds.has(pid)) {
        issues.push({
          path: `recoveryAssumptions.${a.id}`,
          message: `Unknown recovery pathway id referenced: ${pid}`,
        });
      }
    }
  }

  const ampIds = new Set<string>();
  for (const r of def.amplificationRules ?? []) {
    if (ampIds.has(r.id)) {
      issues.push({ path: "amplificationRules", message: `Duplicate amplification rule id: ${r.id}` });
    }
    ampIds.add(r.id);
  }

  return issues.length ? { ok: false, issues } : { ok: true };
}
