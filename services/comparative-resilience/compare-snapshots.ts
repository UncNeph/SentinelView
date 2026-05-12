import { buildExecutiveChangeSummaries } from "@/services/comparative-resilience/executive-change-summaries";
import { buildMetricDelta } from "@/services/comparative-resilience/metric-delta";

import type {
  ResilienceComparableSnapshot,
  ResilienceComparisonResult,
  ResilienceConcentrationDelta,
  ResilienceMetricDelta,
  ResiliencePostureComparison,
  ResiliencePropagationComparison,
  ResilienceRecoveryConfidenceComparison,
  ResilienceStrainComparison,
  ScenarioComparisonViewRow,
  ScenarioPropagationComparisonRow,
} from "@/types/comparative-resilience";
import type { PreparedRiskSubcategoryId } from "@/types/prepared-risk-index";
import type { ScenarioTemplateId } from "@/types/simulation";

import { normalizeOperationalText } from "@/services/explainability/text";

function privilegeOrdinal(
  v: ResilienceComparableSnapshot["exposure"]["privilegedAccessRisk"],
): number {
  if (v === "low") return 0;
  if (v === "moderate") return 1;
  return 2;
}

function subcategoryDelta(
  id: PreparedRiskSubcategoryId,
  label: string,
  baseline: ResilienceComparableSnapshot,
  current: ResilienceComparableSnapshot,
): ResilienceMetricDelta {
  const b = baseline.scoring.subcategoryRaws[id] ?? 0;
  const c = current.scoring.subcategoryRaws[id] ?? 0;
  return buildMetricDelta({
    metricKey: `pri:subcategory:${id}:raw`,
    label,
    baseline: b,
    current: c,
    favorableDirection: "lower_is_better",
    sources: [`pri:subcategory:${id}:raw`],
  });
}

function scenarioMap(
  snap: ResilienceComparableSnapshot,
): Map<ScenarioTemplateId, ResilienceComparableSnapshot["scenarios"][number]> {
  return new Map(snap.scenarios.map((s) => [s.scenarioId, s] as const));
}

function scenarioExecutiveLine(
  id: ScenarioTemplateId,
  title: string,
  b: ResilienceComparableSnapshot["scenarios"][number] | null,
  c: ResilienceComparableSnapshot["scenarios"][number] | null,
  blastPct: number | null,
): string {
  if (!b && c) {
    return normalizeOperationalText(
      `${title}: present only in the current capture — blast ${c.blastRadius}, strain ${c.strainIndex}/5 over ${c.affectedCount} nodes within depth ${c.propagationMaxDepth}.`,
    );
  }
  if (b && !c) {
    return normalizeOperationalText(
      `${title}: present only in the baseline capture — it does not appear in the current executed set.`,
    );
  }
  if (!b && !c) {
    return normalizeOperationalText(`${title}: not present in either executed set.`);
  }
  const bb = b!;
  const cc = c!;
  if (blastPct !== null && Math.abs(blastPct) >= 1) {
    const dir = blastPct < 0 ? "fell" : "rose";
    return normalizeOperationalText(
      `${title}: modeled blast ${dir} by about ${Math.abs(blastPct)}% between captures (${bb.blastRadius} → ${cc.blastRadius}); strain moved ${bb.strainIndex} → ${cc.strainIndex} on the 0–5 scale.`,
    );
  }
  return normalizeOperationalText(
    `${title}: blast and strain stayed within tight bands (${cc.blastRadius} vs ${bb.blastRadius}; ${cc.strainIndex} vs ${bb.strainIndex}) — treat as stable under current modeling.`,
  );
}

/**
 * Deterministic comparison of two portable snapshots from the same framework.
 */
export function compareResilienceSnapshots(
  baseline: ResilienceComparableSnapshot,
  current: ResilienceComparableSnapshot,
): ResilienceComparisonResult {
  const comparedAt = new Date().toISOString();
  const longitudinalNotes: string[] = [];

  if (baseline.schemaVersion !== "1" || current.schemaVersion !== "1") {
    longitudinalNotes.push("One or both snapshots are not schema v1 — comparison may be incomplete.");
  }
  if (baseline.scoring.preparedRiskWeightsVersion !== current.scoring.preparedRiskWeightsVersion) {
    longitudinalNotes.push(
      `Prepared risk weights differ (${baseline.scoring.preparedRiskWeightsVersion} vs ${current.scoring.preparedRiskWeightsVersion}) — prefer raw sub-score and structural deltas before comparing weighted contributions across eras.`,
    );
  }
  if (baseline.scoring.weightsVersion !== current.scoring.weightsVersion) {
    longitudinalNotes.push(
      `Organizational risk scoring prep version differs (${baseline.scoring.weightsVersion} vs ${current.scoring.weightsVersion}) — treat headline index delta as indicative, not strictly longitudinal.`,
    );
  }
  if (baseline.organizationId !== current.organizationId) {
    longitudinalNotes.push(
      "Snapshots reference different organization ids — this compare is structural only; governance ownership may differ.",
    );
  }

  const orgIdx = buildMetricDelta({
    metricKey: "scores:organizationalRiskIndex",
    label: "Organizational risk index (0–100)",
    baseline: baseline.scoring.organizationalRiskIndex,
    current: current.scoring.organizationalRiskIndex,
    favorableDirection: "lower_is_better",
    sources: ["scores:organizationalRiskIndex"],
  });

  const priOverall = buildMetricDelta({
    metricKey: "pri:overallScore",
    label: "Prepared risk index overall (0–100)",
    baseline: baseline.scoring.preparedRiskOverall,
    current: current.scoring.preparedRiskOverall,
    favorableDirection: "lower_is_better",
    sources: ["pri:overallScore"],
  });

  const subIds = [
    ...new Set([
      ...Object.keys(baseline.scoring.subcategoryRaws),
      ...Object.keys(current.scoring.subcategoryRaws),
    ]),
  ] as PreparedRiskSubcategoryId[];

  const subcategoryDeltas = subIds
    .sort((a, b) => a.localeCompare(b))
    .map((id) =>
      subcategoryDelta(
        id,
        id.replace(/_/g, " "),
        baseline,
        current,
      ),
    );

  const posture: ResiliencePostureComparison = {
    organizationalRiskIndex: orgIdx,
    preparedRiskOverall: priOverall,
    subcategoryDeltas,
  };

  const hubDelta = buildMetricDelta({
    metricKey: "exposure:dependencyHubCount",
    label: "Dependency hub count",
    baseline: baseline.exposure.dependencyHubs.length,
    current: current.exposure.dependencyHubs.length,
    favorableDirection: "lower_is_better",
    sources: ["exposure:dependencyHubs"],
  });

  const vendorNodesDelta = buildMetricDelta({
    metricKey: "exposure:vendorNodes",
    label: "Vendor nodes modeled",
    baseline: baseline.exposure.vendorNodes,
    current: current.exposure.vendorNodes,
    favorableDirection: "lower_is_better",
    sources: ["exposure:vendorNodes"],
  });

  const bConc = baseline.exposure.highVendorConcentration;
  const cConc = current.exposure.highVendorConcentration;
  let vendorInterp: ResilienceConcentrationDelta["highVendorConcentration"]["interpretation"] = "unchanged";
  if (bConc && !cConc) vendorInterp = "improved";
  else if (!bConc && cConc) vendorInterp = "regressed";

  const bPriv = baseline.exposure.privilegedAccessRisk;
  const cPriv = current.exposure.privilegedAccessRisk;
  const po = privilegeOrdinal(bPriv);
  const pc = privilegeOrdinal(cPriv);
  let privInterp: ResilienceConcentrationDelta["privilegedAccessRisk"]["interpretation"] = "unchanged";
  if (pc < po) privInterp = "improved";
  else if (pc > po) privInterp = "regressed";

  const concentration: ResilienceConcentrationDelta = {
    dependencyHubCount: hubDelta,
    vendorNodes: vendorNodesDelta,
    highVendorConcentration: {
      baseline: bConc,
      current: cConc,
      interpretation: vendorInterp,
      sources: ["exposure:highVendorConcentration"],
    },
    privilegedAccessRisk: {
      baseline: bPriv,
      current: cPriv,
      interpretation: privInterp,
      sources: ["exposure:privilegedAccessRisk"],
    },
  };

  const maxHopDelta = buildMetricDelta({
    metricKey: "propagation:maxDependencyHops",
    label: "Propagation window (max dependency hops)",
    baseline: baseline.propagation.maxDependencyHops,
    current: current.propagation.maxDependencyHops,
    favorableDirection: "lower_is_better",
    sources: ["propagation:maxDependencyHops"],
    epsilon: 0,
  });

  const bMap = scenarioMap(baseline);
  const cMap = scenarioMap(current);
  const scenarioIds = [...new Set([...bMap.keys(), ...cMap.keys()])].sort((a, b) => a.localeCompare(b));

  const scenarioRows: ScenarioPropagationComparisonRow[] = scenarioIds.map((id) => {
    const b = bMap.get(id) ?? null;
    const c = cMap.get(id) ?? null;
    const bd = b?.propagationMaxDepth ?? null;
    const cd = c?.propagationMaxDepth ?? null;
    const depthDelta = bd !== null && cd !== null ? cd - bd : null;
    const ba = b?.affectedCount ?? null;
    const ca = c?.affectedCount ?? null;
    const coverageDelta = ba !== null && ca !== null ? ca - ba : null;
    return {
      scenarioId: id,
      title: b?.title ?? c?.title ?? id,
      baselineMaxDepth: bd,
      currentMaxDepth: cd,
      depthDelta,
      baselineAffected: ba,
      currentAffected: ca,
      coverageDelta,
      sources: [`scenario:${id}:propagationMaxDepth`, `scenario:${id}:affectedCount`],
    };
  });

  const propagation: ResiliencePropagationComparison = {
    maxDependencyHops: maxHopDelta,
    scenarioRows,
  };

  const meanStrain = buildMetricDelta({
    metricKey: "simulationAggregate:meanStrainIndex",
    label: "Mean operational strain index (0–5)",
    baseline: baseline.simulationAggregate.meanStrainIndex,
    current: current.simulationAggregate.meanStrainIndex,
    favorableDirection: "lower_is_better",
    sources: ["simulationAggregate:meanStrainIndex"],
    epsilon: 0.02,
  });

  const meanOps = buildMetricDelta({
    metricKey: "simulationAggregate:meanOperationsImpact",
    label: "Mean operations impact (0–5)",
    baseline: baseline.simulationAggregate.meanOperationsImpact,
    current: current.simulationAggregate.meanOperationsImpact,
    favorableDirection: "lower_is_better",
    sources: ["simulationAggregate:meanOperationsImpact"],
    epsilon: 0.02,
  });

  const strain: ResilienceStrainComparison = {
    meanStrainIndex: meanStrain,
    meanOperationsImpact: meanOps,
  };

  const recoveryRaw = subcategoryDelta(
    "recovery_confidence",
    "Recovery confidence (raw sub-score)",
    baseline,
    current,
  );

  const meanRec = buildMetricDelta({
    metricKey: "simulationAggregate:meanRecoveryImpact",
    label: "Mean recovery impact across scenarios (0–5)",
    baseline: baseline.simulationAggregate.meanRecoveryImpact,
    current: current.simulationAggregate.meanRecoveryImpact,
    favorableDirection: "lower_is_better",
    sources: ["simulationAggregate:meanRecoveryImpact"],
    epsilon: 0.02,
  });

  const recoveryConfidence: ResilienceRecoveryConfidenceComparison = {
    recoveryConfidenceRaw: recoveryRaw,
    meanScenarioRecoveryImpact: meanRec,
  };

  const scenarioView: ScenarioComparisonViewRow[] = scenarioIds.map((id) => {
    const b = bMap.get(id) ?? null;
    const c = cMap.get(id) ?? null;
    let blastPct: number | null = null;
    if (b && c && b.blastRadius !== 0) {
      blastPct = Math.round(((c.blastRadius - b.blastRadius) / Math.abs(b.blastRadius)) * 1000) / 10;
    }
    const strainDelta = b && c ? Math.round((c.strainIndex - b.strainIndex) * 100) / 100 : null;
    const recoveryDelta = b && c ? Math.round((c.recoveryImpact - b.recoveryImpact) * 100) / 100 : null;
    return {
      scenarioId: id,
      title: b?.title ?? c?.title ?? id,
      category: b?.category ?? c?.category ?? "operational",
      baseline: b
        ? {
            blastRadius: b.blastRadius,
            strainIndex: b.strainIndex,
            affectedCount: b.affectedCount,
            maxDepth: b.propagationMaxDepth,
            recoveryImpact: b.recoveryImpact,
          }
        : null,
      current: c
        ? {
            blastRadius: c.blastRadius,
            strainIndex: c.strainIndex,
            affectedCount: c.affectedCount,
            maxDepth: c.propagationMaxDepth,
            recoveryImpact: c.recoveryImpact,
          }
        : null,
      blastPercentDelta: blastPct,
      strainDelta,
      recoveryDelta,
      executiveLine: scenarioExecutiveLine(id, b?.title ?? c?.title ?? id, b, c, blastPct),
      sources: [`scenario:${id}:metrics`],
    };
  });

  const depConc = subcategoryDeltas.find((d) => d.metricKey === "pri:subcategory:dependency_concentration:raw");
  const executiveChangeSummaries = [
    ...buildExecutiveChangeSummaries(baseline, current, {
      posture,
      concentration,
      strain,
      recoveryConfidence,
    }),
  ];

  if (
    depConc &&
    depConc.interpretation === "improved" &&
    meanStrain.interpretation === "improved" &&
    orgIdx.interpretation === "improved"
  ) {
    executiveChangeSummaries.push({
      id: "summary:dependency_and_blast_co_move",
      text: normalizeOperationalText(
        `Dependency concentration raw score, mean strain, and headline indexes all eased together — consistent with broader dependency diversification in the modeled graph (verify against your change log, not this text alone).`,
      ),
      sources: [
        "pri:subcategory:dependency_concentration:raw",
        "simulationAggregate:meanStrainIndex",
        "scores:organizationalRiskIndex",
      ],
    });
  }

  executiveChangeSummaries.sort((a, b) => a.id.localeCompare(b.id));

  return {
    schemaVersion: "1",
    comparedAt,
    baseline: baseline.subject,
    current: current.subject,
    longitudinalNotes,
    posture,
    concentration,
    propagation,
    strain,
    recoveryConfidence,
    scenarioView,
    executiveChangeSummaries,
  };
}
