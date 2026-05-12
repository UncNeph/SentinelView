import type { OrganizationalRiskAnalysis } from "@/services/risk-engine/analyze-organization";

import type {
  RemediationLeverageClass,
  RemediationModeledGainEstimate,
} from "@/types/remediation-prioritization";
import type { RemediationCategory } from "@/types/simulation";
import type { WeaknessSignal } from "@/types/simulation";

import type { AggregatedRemediationCandidate } from "@/services/remediation-prioritization/aggregate-candidates";

function clamp5(n: number): number {
  return Math.min(5, Math.max(0, Math.round(n * 10) / 10));
}

const VENDOR_WORDS = /\b(vendor|supplier|saas|third[-\s]?party|concentration|outsource)\b/i;
const BACKUP_WORDS = /\b(backup|restore|recovery|runbook|resilien)\b/i;
const MFA_WORDS = /\b(mfa|multi[-\s]?factor|session|credential|identity)\b/i;

/**
 * Ordinal 0–5 estimates from category, wording, exposure, and merged weaknesses — template-only, not forecasts.
 */
export function estimateModeledRemediationGains(
  candidate: AggregatedRemediationCandidate,
  analysis: OrganizationalRiskAnalysis,
  weaknesses: readonly WeaknessSignal[],
): RemediationModeledGainEstimate {
  const { exposure } = analysis;
  const wkeys = new Set(weaknesses.map((w) => w.key));
  const title = candidate.title;
  const cat = candidate.category;
  const sources: string[] = [];

  let concentrationRelief = 0;
  if (cat === "vendor" || VENDOR_WORDS.test(title)) {
    if (exposure.highVendorConcentration) {
      concentrationRelief = 4.2;
      sources.push("exposure:highVendorConcentration=true");
    } else if (exposure.vendorNodes >= 4) {
      concentrationRelief = 3;
      sources.push(`exposure:vendorNodes=${exposure.vendorNodes}`);
    } else {
      concentrationRelief = 1.5;
      sources.push("category:vendor");
    }
    if (wkeys.has("vendor_concentration")) {
      concentrationRelief = Math.min(5, concentrationRelief + 0.5);
      sources.push("weakness:vendor_concentration");
    }
  } else if (cat === "identity" && exposure.highVendorConcentration) {
    concentrationRelief = 1;
    sources.push("exposure:highVendorConcentration", "category:identity");
  }

  let propagationDampening = 0;
  if (cat === "identity" || cat === "access") {
    if (exposure.privilegedAccessRisk === "high") {
      propagationDampening = 4;
      sources.push("exposure:privilegedAccessRisk=high");
    } else if (exposure.privilegedAccessRisk === "moderate") {
      propagationDampening = 2.5;
      sources.push("exposure:privilegedAccessRisk=moderate");
    } else {
      propagationDampening = 1.2;
      sources.push("exposure:privilegedAccessRisk=low");
    }
    if (wkeys.has("privileged_access_hygiene")) {
      propagationDampening = Math.min(5, propagationDampening + 0.6);
      sources.push("weakness:privileged_access_hygiene");
    }
  }
  if (exposure.dependencyHubs.length >= 2 && (cat === "identity" || cat === "access")) {
    propagationDampening = Math.min(5, propagationDampening + 0.8);
    sources.push(`exposure:dependencyHubs=${exposure.dependencyHubs.length}`);
  }

  let strainReduction = 0;
  if (cat === "identity" && (wkeys.has("weak_mfa_surface") || MFA_WORDS.test(title))) {
    strainReduction = 3.4;
    sources.push("weakness:weak_mfa_surface");
  }
  if (cat === "vendor" && wkeys.has("vendor_concentration")) {
    strainReduction = Math.min(5, strainReduction + 2.2);
    sources.push("weakness:vendor_concentration");
  }
  if (cat === "access") {
    strainReduction = Math.min(5, strainReduction + 2);
    sources.push("category:access");
  }

  let recoveryConfidenceLift = 0;
  if (cat === "resilience" || BACKUP_WORDS.test(title)) {
    recoveryConfidenceLift = wkeys.has("backup_and_recovery_fragility") ? 4.5 : 3;
    sources.push("category:resilience");
    if (wkeys.has("backup_and_recovery_fragility")) {
      sources.push("weakness:backup_and_recovery_fragility");
    }
  }
  if (cat === "identity" && wkeys.has("backup_and_recovery_fragility") && MFA_WORDS.test(title)) {
    recoveryConfidenceLift = Math.min(5, recoveryConfidenceLift + 0.5);
    sources.push("weakness:backup_and_recovery_fragility");
  }

  let dependencyDiversification = 0;
  if (cat === "vendor" && (exposure.highVendorConcentration || exposure.dependencyHubs.length >= 2)) {
    dependencyDiversification = 4;
    sources.push("exposure:dependencyHubs", "exposure:vendorConcentrationSignal");
  } else if (cat === "vendor") {
    dependencyDiversification = 2;
    sources.push("category:vendor");
  }
  if (cat === "governance" && exposure.dependencyHubs.length >= 3) {
    dependencyDiversification = Math.min(5, dependencyDiversification + 1);
    sources.push("exposure:dependencyHubs", "category:governance");
  }

  return {
    concentrationRelief: clamp5(concentrationRelief),
    propagationDampening: clamp5(propagationDampening),
    strainReduction: clamp5(strainReduction),
    recoveryConfidenceLift: clamp5(recoveryConfidenceLift),
    dependencyDiversification: clamp5(dependencyDiversification),
    sources: [...new Set(sources)].sort((a, b) => a.localeCompare(b)),
  };
}

export function leverageScoreFromGains(g: RemediationModeledGainEstimate): number {
  return (
    g.concentrationRelief +
    g.propagationDampening +
    g.strainReduction +
    g.recoveryConfidenceLift +
    g.dependencyDiversification * 0.85
  );
}

export function classifyLeverage(
  category: RemediationCategory,
  gains: RemediationModeledGainEstimate,
  exposure: OrganizationalRiskAnalysis["exposure"],
): RemediationLeverageClass {
  const ls = leverageScoreFromGains(gains);
  const structuralPressure =
    (exposure.highVendorConcentration ? 1 : 0) +
    (exposure.privilegedAccessRisk === "high" ? 1 : 0) +
    (exposure.dependencyHubs.length >= 3 ? 1 : 0);

  if (ls >= 12 || (ls >= 9 && structuralPressure >= 2)) {
    return "structural";
  }
  if (ls >= 6 || category === "vendor" || category === "resilience" || category === "access") {
    return "hybrid";
  }
  if (category === "governance" && ls < 5) {
    return "procedural";
  }
  return ls >= 5 ? "hybrid" : "procedural";
}
