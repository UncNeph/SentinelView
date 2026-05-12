import { compareResilienceSnapshots } from "@/services/comparative-resilience/compare-snapshots";

import type { OrganizationMemoryDriftSignal, OrganizationMemoryEntryRow } from "@/types/organizational-memory";

/**
 * Deterministic drift scan between two captures — thresholds are internal constants, not benchmarks.
 */
export function detectOperationalMemoryDrift(
  baseline: OrganizationMemoryEntryRow,
  current: OrganizationMemoryEntryRow,
): readonly OrganizationMemoryDriftSignal[] {
  const cmp = compareResilienceSnapshots(
    baseline.payload.resilienceSnapshot,
    current.payload.resilienceSnapshot,
  );
  const signals: OrganizationMemoryDriftSignal[] = [];

  const idx = cmp.posture.organizationalRiskIndex;
  if (Math.abs(idx.absoluteDelta) >= 5 && idx.interpretation === "regressed") {
    signals.push({
      id: "drift:org_index_up",
      severity: "material",
      text: `Organizational risk index rose by ${idx.absoluteDelta} points between captures — modeled exposure widened on the 0–100 scale.`,
      sources: ["scores:organizationalRiskIndex", ...idx.sources],
    });
  } else if (Math.abs(idx.absoluteDelta) >= 3 && idx.interpretation === "regressed") {
    signals.push({
      id: "drift:org_index_up_mild",
      severity: "notice",
      text: `Organizational risk index edged up by ${idx.absoluteDelta} points — worth confirming whether graph edits or weight version changes explain the move.`,
      sources: [...cmp.longitudinalNotes, ...idx.sources],
    });
  }

  const meanBlast =
    current.payload.resilienceSnapshot.simulationAggregate.meanBlastRadius -
    baseline.payload.resilienceSnapshot.simulationAggregate.meanBlastRadius;
  if (meanBlast >= 5) {
    signals.push({
      id: "drift:mean_blast_up",
      severity: "material",
      text: `Mean modeled blast radius across scenarios increased by about ${meanBlast.toFixed(1)} points between captures.`,
      sources: ["simulationAggregate:meanBlastRadius"],
    });
  }

  const pr = cmp.concentration.privilegedAccessRisk;
  if (pr.interpretation === "regressed") {
    signals.push({
      id: "drift:privilege_bucket",
      severity: "material",
      text: `Privileged access risk classification worsened from ${pr.baseline} to ${pr.current}.`,
      sources: [...pr.sources],
    });
  }

  const rc = cmp.recoveryConfidence.recoveryConfidenceRaw;
  if (rc.interpretation === "regressed" && Math.abs(rc.absoluteDelta) >= 6) {
    signals.push({
      id: "drift:recovery_raw",
      severity: "notice",
      text: `Recovery confidence raw sub-score increased by ${rc.absoluteDelta} — modeled recovery proof may have thinned in the graph slice.`,
      sources: [...rc.sources],
    });
  }

  return signals.sort((a, b) => a.id.localeCompare(b.id));
}
