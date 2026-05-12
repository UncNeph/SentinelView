import type { SimulationContext } from "@/services/simulation-engine/context";

import type { OperationalLayerId } from "@/types/operational-layers";

/**
 * Bounded multiplicative amplifier when multiple organizational lenses align on one hop.
 * Deterministic; not threat-path multipliers.
 */
export function crossLayerAmplificationMultiplier(
  layers: ReadonlySet<OperationalLayerId>,
  ctx: SimulationContext,
): number {
  let m = 1;
  const s = layers;

  if (s.has("vendor") && s.has("workflow")) {
    m *= 1.035;
  }
  if (s.has("vendor") && s.has("recovery")) {
    m *= 1.028;
  }
  if (s.has("identity") && s.has("workflow")) {
    m *= 1.03;
  }
  if (s.has("compliance") && (s.has("vendor") || s.has("workflow"))) {
    m *= 1.025;
  }
  if (s.has("operational_concentration") && s.size >= 3) {
    m *= 1.04;
  }
  if (s.has("communication") && s.has("recovery") && ctx.derived.backupFragility === "high") {
    m *= 1.022;
  }

  return Math.min(1.12, Math.round(m * 1000) / 1000);
}
