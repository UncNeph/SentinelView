import { normalizeOperationalText } from "@/services/explainability/text";

import type { RemediationModeledGainEstimate } from "@/types/remediation-prioritization";
import type { RemediationLeverageClass } from "@/types/remediation-prioritization";
import type { RemediationCategory } from "@/types/simulation";

function lineForGain(label: string, value: number, mechanism: string): string | null {
  if (value <= 0.2) return null;
  return normalizeOperationalText(
    `${label} modeled relief index ${value.toFixed(1)}/5 — ${mechanism}`,
  );
}

export function buildPrioritizationExplainLines(input: {
  category: RemediationCategory;
  leverageClass: RemediationLeverageClass;
  gains: RemediationModeledGainEstimate;
  contributingScenarioCount: number;
}): { lines: string[]; structuralSignals: string[] } {
  const lines: string[] = [];
  const structuralSignals: string[] = [];

  lines.push(
    normalizeOperationalText(
      `Leverage class: ${input.leverageClass} — ${input.leverageClass === "structural" ? "primarily shifts modeled graph posture or concentration." : input.leverageClass === "hybrid" ? "mixes structural and operating discipline." : "mostly operating discipline without a strong modeled topology shift in this slice."}`,
    ),
  );

  const c = lineForGain(
    "Concentration",
    input.gains.concentrationRelief,
    "reduces shared-vendor calendar coupling in the exposure snapshot when executed credibly.",
  );
  if (c) {
    lines.push(c);
    if (input.gains.concentrationRelief >= 3) structuralSignals.push("concentration_relief");
  }
  const p = lineForGain(
    "Propagation dampening",
    input.gains.propagationDampening,
    "narrows privileged and access amplification bands used in strain transfer.",
  );
  if (p) {
    lines.push(p);
    if (input.gains.propagationDampening >= 3) structuralSignals.push("propagation_dampening");
  }
  const s = lineForGain(
    "Operational strain",
    input.gains.strainReduction,
    "reduces modeled coordination load on identity and vendor paths.",
  );
  if (s) lines.push(s);

  const r = lineForGain(
    "Recovery confidence",
    input.gains.recoveryConfidenceLift,
    "supports the recovery-confidence sub-index by strengthening proof paths.",
  );
  if (r) {
    lines.push(r);
    if (input.gains.recoveryConfidenceLift >= 3) structuralSignals.push("recovery_confidence");
  }

  const d = lineForGain(
    "Dependency diversification",
    input.gains.dependencyDiversification,
    "widens vendor and hub redundancy signals in the modeled dependency slice.",
  );
  if (d) {
    lines.push(d);
    if (input.gains.dependencyDiversification >= 3) structuralSignals.push("dependency_diversification");
  }

  lines.push(
    normalizeOperationalText(
      `Grounded in ${input.contributingScenarioCount} contributing scenario template(s); ranks are not incident likelihoods.`,
    ),
  );

  return {
    lines: [...new Set(lines)],
    structuralSignals: [...new Set(structuralSignals)].sort((a, b) => a.localeCompare(b)),
  };
}
