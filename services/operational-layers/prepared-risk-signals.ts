import type { PreparedRiskIndexResult, PreparedRiskSubcategoryId } from "@/types/prepared-risk-index";

export function signalMassForLayer(
  prepared: PreparedRiskIndexResult,
  signalIds: readonly PreparedRiskSubcategoryId[],
): number {
  const want = new Set(signalIds);
  let sum = 0;
  for (const s of prepared.subcategories) {
    if (want.has(s.id)) {
      sum += s.weightedContribution;
    }
  }
  return Math.round(sum * 100) / 100;
}

export function observationsForLayer(
  prepared: PreparedRiskIndexResult,
  signalIds: readonly PreparedRiskSubcategoryId[],
  max = 2,
): string[] {
  const want = new Set(signalIds);
  const lines: string[] = [];
  const sorted = [...prepared.subcategories]
    .filter((s) => want.has(s.id))
    .sort((a, b) => b.rawScore - a.rawScore || a.id.localeCompare(b.id));
  for (const s of sorted) {
    for (const o of s.observations) {
      if (o && !lines.includes(o)) {
        lines.push(o);
        if (lines.length >= max) return lines;
      }
    }
  }
  return lines;
}
