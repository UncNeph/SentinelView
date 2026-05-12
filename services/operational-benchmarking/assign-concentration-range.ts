import "server-only";

import type { OrganizationalRiskAnalysis } from "@/services/risk-engine/analyze-organization";
import type { ConcentrationExposureRange } from "@/types/operational-benchmarking";

export function assignConcentrationExposureRange(
  analysis: OrganizationalRiskAnalysis,
): ConcentrationExposureRange {
  const dep = analysis.scores.preparedRiskIndex.subcategories.find(
    (s) => s.id === "dependency_concentration",
  )!;
  const ven = analysis.scores.preparedRiskIndex.subcategories.find((s) => s.id === "vendor_reliance")!;
  const { exposure } = analysis;

  const dr = dep.rawScore;
  const vr = ven.rawScore;
  const hubs = exposure.dependencyHubs.length;
  const hvc = exposure.highVendorConcentration;

  let id: ConcentrationExposureRange["id"] = "low";
  let label = "Low modeled concentration pressure";
  let rationale =
    "Dependency and vendor sub-scores sit in the lower portion of the internal range, and exposure flags do not show acute hub or vendor concentration in this slice.";

  if (dr >= 62 || vr >= 62 || hvc || hubs >= 5) {
    id = "acute";
    label = "Acute modeled concentration pressure";
    rationale =
      "At least one of: dependency or vendor raw stress in the acute band, high vendor concentration flag, or many modeled dependency hubs — concentration deserves explicit sequencing attention.";
  } else if (dr >= 52 || vr >= 52 || hubs >= 3) {
    id = "high";
    label = "High modeled concentration pressure";
    rationale =
      "Dependency or vendor stress is elevated, or hub count is material — treat as a primary portfolio theme even if not yet acute.";
  } else if (dr >= 40 || vr >= 40 || hubs >= 2) {
    id = "moderate";
    label = "Moderate modeled concentration pressure";
    rationale =
      "Concentration signals are present but below the high internal threshold — monitor alongside propagation and recovery reads.";
  }

  return {
    id,
    label,
    rationale,
    signals: {
      dependencyConcentrationRaw: dr,
      vendorRelianceRaw: vr,
      highVendorConcentrationFlag: hvc,
      dependencyHubCount: hubs,
    },
    sources: [
      "benchmark:concentration:internal_range",
      "prepared_risk_index:dependency_concentration",
      "prepared_risk_index:vendor_reliance",
      "exposure:dependencyHubs",
      "exposure:highVendorConcentration",
    ],
  };
}
