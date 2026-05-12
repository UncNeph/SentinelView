import { normalizeOperationalText } from "@/services/explainability/text";

import type { OrganizationalExposureSnapshot } from "@/types/risk-graph";

export function executiveRiskPostureStatement(index: number): string {
  if (index < 38) {
    return "Modeled posture reads steady: structural dependencies are within an ordinary operating band for leadership attention.";
  }
  if (index < 58) {
    return "Modeled posture reads serviceable: a short list of concentration and recovery items warrants calendar time.";
  }
  if (index < 76) {
    return "Modeled posture reads pressured: dependency and recovery signals merit a sequenced improvement plan.";
  }
  return "Modeled posture reads elevated: align leadership on a narrow set of structural decisions before adding scope.";
}

export function executiveResilienceOrientationStatement(
  exposure: OrganizationalExposureSnapshot,
): string {
  const parts: string[] = [];
  if (exposure.highVendorConcentration) {
    parts.push("vendor relationships share calendars and outage surfaces");
  }
  if (exposure.privilegedAccessRisk === "high") {
    parts.push("privileged access paths are dense relative to the modeled graph");
  }
  if (exposure.criticalSystemArchetypes === 0) {
    parts.push("critical system archetypes are not yet fully represented");
  }
  if (parts.length === 0) {
    return "Resilience orientation is balanced against what is modeled: maintain proof work on backups and runbooks rather than expanding tooling breadth alone.";
  }
  return normalizeOperationalText(
    `Resilience orientation highlights ${parts.join("; ")} — each item is addressable with owners, sequencing, and evidence, not broad mandates.`,
  );
}
