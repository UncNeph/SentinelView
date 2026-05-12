import {
  buildComputationContext,
  buildSubcategoryScores,
} from "@/services/risk-graph/prepared-risk-index/category-scores";
import { assertWeightsSumToOne } from "@/services/risk-graph/prepared-risk-index/weights";

import {
  PREPARED_RISK_WEIGHTS_VERSION,
  type PreparedRiskIndexResult,
  type PreparedRiskSubcategoryId,
} from "@/types/prepared-risk-index";
import type {
  OrganizationalExposureSnapshot,
  OrganizationalRiskGraph,
  PropagationPrep,
} from "@/types/risk-graph";

assertWeightsSumToOne();

const AMPLIFICATION_COPY: Partial<Record<PreparedRiskSubcategoryId, string>> = {
  dependency_concentration: "Dependency concentration increased exposure through shared hubs and inbound fan-in.",
  propagation_exposure: "Propagation exposure widened — downstream reach covers a large share of the modeled graph.",
  privileged_access_concentration: "Privileged access concentration amplified operational coordination load.",
  recovery_confidence: "Recovery confidence gap is elevated — restore sequencing may extend the operational pause.",
  workflow_fragility: "Workflow fragility elevated strain where hand-offs lack buffering redundancy.",
  vendor_reliance: "Vendor reliance increased exposure to shared external runbooks and calendars.",
  operational_redundancy: "Limited operational redundancy leaves fewer alternate paths when a node stalls.",
  resilience_posture: "Resilience posture gap signals fewer modeled controls absorbing cascade energy.",
  compliance_amplification: "Compliance amplification adds assurance workload alongside delivery stress.",
  structural_chokepoints: "Structural chokepoints funnel work through a small set of bottleneck nodes.",
};

const OFFSET_COPY: Partial<Record<PreparedRiskSubcategoryId, string>> = {
  operational_redundancy: "Workflow and asset redundancy dampened cascade expansion in the model.",
  resilience_posture: "Control and organizational resilience attributes trimmed overall exposure.",
  recovery_confidence: "Recovery validation signals reduced the modeled recovery-confidence gap.",
  propagation_exposure: "A tight propagation envelope limited how far strain could spread structurally.",
  vendor_reliance: "Vendor footprint is modest relative to the modeled graph — less shared calendar risk.",
};

function amplificationLines(
  subs: PreparedRiskIndexResult["subcategories"],
): string[] {
  const lines: string[] = [];
  const sorted = [...subs].sort((a, b) => b.rawScore - a.rawScore || a.id.localeCompare(b.id));
  for (const s of sorted) {
    if (s.rawScore < 52) continue;
    const template = AMPLIFICATION_COPY[s.id];
    if (template) {
      lines.push(template);
    }
  }
  return [...new Set(lines)].slice(0, 6);
}

function resilienceLines(
  subs: PreparedRiskIndexResult["subcategories"],
): string[] {
  const byId = new Map(subs.map((s) => [s.id, s] as const));
  const lines: string[] = [];

  const redundancy = byId.get("operational_redundancy");
  if (redundancy && redundancy.rawScore < 38 && OFFSET_COPY.operational_redundancy) {
    lines.push(OFFSET_COPY.operational_redundancy);
  }

  const posture = byId.get("resilience_posture");
  if (posture && posture.rawScore < 40 && OFFSET_COPY.resilience_posture) {
    lines.push(OFFSET_COPY.resilience_posture);
  }

  const recovery = byId.get("recovery_confidence");
  if (recovery && recovery.rawScore < 42 && OFFSET_COPY.recovery_confidence) {
    lines.push(OFFSET_COPY.recovery_confidence);
  }

  const propagation = byId.get("propagation_exposure");
  if (propagation && propagation.rawScore < 35 && OFFSET_COPY.propagation_exposure) {
    lines.push(OFFSET_COPY.propagation_exposure);
  }

  const vendor = byId.get("vendor_reliance");
  if (vendor && vendor.rawScore < 35 && OFFSET_COPY.vendor_reliance) {
    lines.push(OFFSET_COPY.vendor_reliance);
  }

  if (lines.length === 0) {
    lines.push(
      "No strong resilience offset dominated this run — exposure is driven by the highest-weighted stress dimensions above.",
    );
  }

  return [...new Set(lines)].slice(0, 5);
}

function operationalObservations(subs: PreparedRiskIndexResult["subcategories"]): string[] {
  const top = [...subs].sort((a, b) => b.weightedContribution - a.weightedContribution);
  const obs: string[] = [];
  for (const s of top.slice(0, 3)) {
    if (s.observations[0]) {
      obs.push(`${s.label}: ${s.observations[0]}`);
    }
  }
  return obs.slice(0, 5);
}

export function computePreparedRiskIndex(
  graph: OrganizationalRiskGraph,
  exposure: OrganizationalExposureSnapshot,
  propagation: PropagationPrep,
): PreparedRiskIndexResult {
  const ctx = buildComputationContext(graph, exposure, propagation);
  const subcategories = buildSubcategoryScores(ctx);

  let overall = 0;
  for (const s of subcategories) {
    overall += s.weight * s.rawScore;
  }
  const overallScore = Math.min(100, Math.max(0, Math.round(overall)));

  const base: PreparedRiskIndexResult = {
    schemaVersion: "1",
    weightsVersion: PREPARED_RISK_WEIGHTS_VERSION,
    overallScore,
    subcategories,
    amplificationNarratives: [],
    resilienceOffsets: [],
    operationalObservations: [],
  };

  return {
    ...base,
    amplificationNarratives: amplificationLines(subcategories),
    resilienceOffsets: resilienceLines(subcategories),
    operationalObservations: operationalObservations(subcategories),
  };
}
