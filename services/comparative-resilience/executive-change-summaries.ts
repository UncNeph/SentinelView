import type {
  ResilienceComparisonResult,
  ResilienceComparableSnapshot,
} from "@/types/comparative-resilience";

import { normalizeOperationalText } from "@/services/explainability/text";

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function relativeReductionPercent(baseline: number, current: number): number | null {
  if (baseline <= 0) return null;
  if (current >= baseline) return null;
  return round1(((baseline - current) / baseline) * 100);
}

function relativeIncreasePercent(baseline: number, current: number): number | null {
  if (baseline <= 0) return null;
  if (current <= baseline) return null;
  return round1(((current - baseline) / baseline) * 100);
}

/**
 * Deterministic, citeable leadership lines — no invented causality beyond snapshot deltas.
 */
export function buildExecutiveChangeSummaries(
  baseline: ResilienceComparableSnapshot,
  current: ResilienceComparableSnapshot,
  partial: Pick<
    ResilienceComparisonResult,
    "posture" | "concentration" | "strain" | "recoveryConfidence"
  >,
): ResilienceComparisonResult["executiveChangeSummaries"] {
  const out: Array<ResilienceComparisonResult["executiveChangeSummaries"][number]> = [];

  const bMean = baseline.simulationAggregate.meanBlastRadius;
  const cMean = current.simulationAggregate.meanBlastRadius;
  const blastReduce = relativeReductionPercent(bMean, cMean);
  if (blastReduce !== null && blastReduce >= 1) {
    out.push({
      id: "summary:mean_blast_reduction",
      text: normalizeOperationalText(
        `Mean modeled blast radius across executed scenarios fell from ${bMean} to ${cMean} — about a ${blastReduce}% relative reduction between "${baseline.subject.label}" and "${current.subject.label}".`,
      ),
      sources: [
        `compare:simulationAggregate.meanBlastRadius`,
        `baseline:${baseline.subject.capturedAt}`,
        `current:${current.subject.capturedAt}`,
      ],
    });
  }
  const blastIncrease = relativeIncreasePercent(bMean, cMean);
  if (blastIncrease !== null && blastIncrease >= 1) {
    out.push({
      id: "summary:mean_blast_increase",
      text: normalizeOperationalText(
        `Mean modeled blast radius rose from ${bMean} to ${cMean} — about a ${blastIncrease}% relative increase between captures; dependency or concentration changes in the graph merit review.`,
      ),
      sources: [`compare:simulationAggregate.meanBlastRadius`],
    });
  }

  const pr = partial.concentration.privilegedAccessRisk;
  if (pr.interpretation === "unchanged") {
    out.push({
      id: "summary:privilege_unchanged",
      text: normalizeOperationalText(
        `Privileged access risk classification remains ${pr.current} between "${baseline.subject.label}" and "${current.subject.label}"; if MFA or access controls advanced, confirm whether privileged_access_concentration raw scores moved even though the class bucket did not.`,
      ),
      sources: [`exposure:privilegedAccessRisk`, `pri:privileged_access_concentration:raw`],
    });
  } else if (pr.interpretation === "improved") {
    out.push({
      id: "summary:privilege_improved",
      text: normalizeOperationalText(
        `Privileged access risk classification eased from ${pr.baseline} to ${pr.current} between captures.`,
      ),
      sources: [`exposure:privilegedAccessRisk`],
    });
  } else {
    out.push({
      id: "summary:privilege_regressed",
      text: normalizeOperationalText(
        `Privileged access risk classification moved from ${pr.baseline} to ${pr.current} between captures — review modeled privileged nodes and dependency fan-in.`,
      ),
      sources: [`exposure:privilegedAccessRisk`],
    });
  }

  const rc = partial.recoveryConfidence.recoveryConfidenceRaw;
  const rawReduce = relativeReductionPercent(rc.baseline, rc.current);
  if (rawReduce !== null && rawReduce >= 1 && rc.interpretation === "improved") {
    out.push({
      id: "summary:recovery_confidence_raw",
      text: normalizeOperationalText(
        `Prepared risk “recovery confidence” raw score moved from ${rc.baseline} to ${rc.current} — about a ${rawReduce}% relative reduction (lower raw reads as stronger modeled recovery proof in this index).`,
      ),
      sources: [`pri:recovery_confidence:raw`, `compare:subcategoryRaws`],
    });
  }

  const hub = partial.concentration.dependencyHubCount;
  if (hub.interpretation !== "unchanged" && Math.abs(hub.absoluteDelta) >= 1) {
    out.push({
      id: "summary:hub_shift",
      text: normalizeOperationalText(
        `Modeled dependency hubs shifted from ${hub.baseline} to ${hub.current} — hub fan-in changes how coordination queues are represented in the graph.`,
      ),
      sources: [`exposure:dependencyHubCount`],
    });
  }

  const vendorFlag = partial.concentration.highVendorConcentration;
  if (vendorFlag.interpretation === "improved") {
    out.push({
      id: "summary:vendor_concentration_flag",
      text: normalizeOperationalText(
        `Vendor concentration flag moved from elevated to not elevated in the exposure snapshot between captures.`,
      ),
      sources: [`exposure:highVendorConcentration`],
    });
  }

  const strain = partial.strain.meanStrainIndex;
  if (strain.interpretation === "improved" && Math.abs(strain.absoluteDelta) >= 0.05) {
    out.push({
      id: "summary:strain_eased",
      text: normalizeOperationalText(
        `Mean operational strain index across scenarios eased from ${strain.baseline} to ${strain.current} on the 0–5 scale.`,
      ),
      sources: [`compare:simulationAggregate.meanStrainIndex`],
    });
  }

  return [...out].sort((a, b) => a.id.localeCompare(b.id));
}
