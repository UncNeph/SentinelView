import { normalizeOperationalText, uniqueStrings } from "@/services/explainability/text";

import type { PreparednessExplainability } from "@/types/explainability";
import type { PreparedRiskIndexResult } from "@/types/prepared-risk-index";

export function explainPreparedRiskIndex(prepared: PreparedRiskIndexResult): PreparednessExplainability {
  const indexFraming = normalizeOperationalText(
    `The Prepared Risk Index is a weighted composite (0–100) built from ten documented dimensions of operational exposure in the graph. Higher values mean more structural load relative to what is modeled — not a forecast of whether disruptions will occur. Weights version ${prepared.weightsVersion} is fixed in code for auditability.`,
  );

  const sorted = [...prepared.subcategories].sort(
    (a, b) => b.weightedContribution - a.weightedContribution || a.label.localeCompare(b.label),
  );

  const contributorSummaries = sorted.slice(0, 5).map((s) =>
    normalizeOperationalText(
      `${s.label} contributed ${s.weightedContribution.toFixed(1)} index points (raw ${s.rawScore}, weight ${(s.weight * 100).toFixed(0)}%).`,
    ),
  );

  const exposureAmplifiers = uniqueStrings(
    [...prepared.amplificationNarratives.map((s) => normalizeOperationalText(s))],
    8,
  );

  const resilienceOffsets = uniqueStrings(
    [...prepared.resilienceOffsets.map((s) => normalizeOperationalText(s))],
    6,
  );

  const operationalObservations = uniqueStrings(
    [...prepared.operationalObservations.map((s) => normalizeOperationalText(s))],
    6,
  );

  return {
    indexFraming,
    contributorSummaries,
    exposureAmplifiers,
    resilienceOffsets,
    operationalObservations,
  };
}
