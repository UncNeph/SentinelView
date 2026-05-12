import type {
  EscalationStep,
  OperationalImpactModel,
} from "@/types/simulation";
import type { OrganizationalExposureSnapshot } from "@/types/risk-graph";

function clampIntensity(n: number): number {
  if (Number.isNaN(n)) return 0;
  return Math.min(5, Math.max(0, Math.round(n * 10) / 10));
}

function complianceMultiplier(exposure: OrganizationalExposureSnapshot): number {
  if (exposure.compliancePressure === "heavy") return 1.25;
  if (exposure.compliancePressure === "moderate") return 1.1;
  if (exposure.compliancePressure === "light") return 1.0;
  return 1.05;
}

export type ImpactProfile = {
  base: OperationalImpactModel;
  /** Multiplier applied after escalation depth */
  stressFactor: number;
};

export function composeOperationalImpact(
  profile: ImpactProfile,
  escalation: readonly EscalationStep[],
  exposure: OrganizationalExposureSnapshot,
): OperationalImpactModel {
  const depthBoost = Math.min(1.35, 1 + escalation.length * 0.06);
  const compliance = complianceMultiplier(exposure);

  const scale = profile.stressFactor * depthBoost * compliance;

  return {
    operations: clampIntensity(profile.base.operations * scale),
    revenue: clampIntensity(profile.base.revenue * scale),
    compliance: clampIntensity(profile.base.compliance * scale),
    recovery: clampIntensity(profile.base.recovery * scale),
  };
}
