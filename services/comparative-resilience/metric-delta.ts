import type { ResilienceMetricDelta } from "@/types/comparative-resilience";

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

/**
 * Deterministic delta for numeric metrics with explicit favorable direction.
 */
export function buildMetricDelta(input: {
  metricKey: string;
  label: string;
  baseline: number;
  current: number;
  favorableDirection: ResilienceMetricDelta["favorableDirection"];
  sources: readonly string[];
  epsilon?: number;
}): ResilienceMetricDelta {
  const { baseline, current, favorableDirection } = input;
  const eps = input.epsilon ?? 1e-6;
  const absoluteDelta = round2(current - baseline);
  const percentDelta =
    baseline !== 0 ? round1(((current - baseline) / Math.abs(baseline)) * 100) : null;

  let interpretation: ResilienceMetricDelta["interpretation"] = "unchanged";
  if (Math.abs(current - baseline) > eps) {
    if (favorableDirection === "lower_is_better") {
      interpretation = current < baseline ? "improved" : "regressed";
    } else {
      interpretation = current > baseline ? "improved" : "regressed";
    }
  }

  return {
    metricKey: input.metricKey,
    label: input.label,
    baseline: round2(baseline),
    current: round2(current),
    absoluteDelta,
    percentDelta,
    favorableDirection,
    interpretation,
    sources: input.sources,
  };
}
