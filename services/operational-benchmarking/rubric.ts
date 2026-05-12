/**
 * SentinelView internal benchmarking rubric v1.
 * Thresholds are product-defined for consistent UX — not industry survey data.
 */

export const RUBRIC_VERSION = "internal_rubric_v1";

/** Portfolio Prepared / PRI-style 0–100 scale. */
export const PRI_ACUTE_MIN = 72;
export const PRI_ELEVATED_MIN = 58;
export const PRI_MODERATE_MIN = 45;

/** Graph propagation prep — hop envelope. */
export const PROP_DEPTH_TIGHT_MAX_HOPS = 3;
export const PROP_DEPTH_MODERATE_MAX_HOPS = 5;

/** Scenario suite aggregate — mean max propagation depth per run. */
export const SCENARIO_DEPTH_TIGHT_MAX = 3;
export const SCENARIO_DEPTH_MODERATE_MAX = 5;

/** Preparedness sub-raw distribution bins (0–100 each). */
export const PREP_RAW_LOW_MAX = 39;
export const PREP_RAW_MID_MAX = 61;

export function priBandLabel(
  pri: number,
): "acute" | "elevated" | "moderate" | "controlled" {
  if (pri >= PRI_ACUTE_MIN) return "acute";
  if (pri >= PRI_ELEVATED_MIN) return "elevated";
  if (pri >= PRI_MODERATE_MIN) return "moderate";
  return "controlled";
}

export function propagationHopBand(
  hops: number,
): "tight" | "moderate" | "extended" {
  if (hops <= PROP_DEPTH_TIGHT_MAX_HOPS) return "tight";
  if (hops <= PROP_DEPTH_MODERATE_MAX_HOPS) return "moderate";
  return "extended";
}
