import { normalizeOperationalText, uniqueStrings } from "@/services/explainability/text";

import type { PropagationFactorEvent } from "@/types/operational-propagation";
import type { OperationalImpactModel } from "@/types/simulation";

/**
 * How modeled controls and resilience trimmed propagation — from dampening events only.
 */
export function explainPropagationResilience(
  dampening: readonly PropagationFactorEvent[],
): string[] {
  const lines: string[] = [];
  for (const d of [...dampening].sort((a, b) => a.ruleId.localeCompare(b.ruleId)).slice(0, 8)) {
    const t = normalizeOperationalText(d.label);
    if (t) {
      lines.push(`Resilience offset: ${t}`);
    }
  }
  if (lines.length === 0) {
    lines.push(
      "Few explicit resilience dampeners registered in this path — the model did not attribute large reductions to control nodes here.",
    );
  }
  return uniqueStrings(lines, 8);
}

/**
 * Recovery dimension read alongside propagation dampening — deterministic band copy.
 */
export function explainRecoveryPostureLine(impact: OperationalImpactModel): string {
  const r = impact.recovery;
  if (r < 1.5) {
    return "Recovery posture in the impact model reads as contained — leadership time stays within ordinary rehearsal expectations.";
  }
  if (r < 2.8) {
    return "Recovery posture reads as noticeable — vendor calendars and runbook clarity begin to matter for timeline confidence.";
  }
  if (r < 3.9) {
    return "Recovery posture reads as material — parallel restore and assurance threads should be assumed until confidence returns.";
  }
  return "Recovery posture reads as significant — extended leadership and vendor coordination should be budgeted explicitly.";
}
