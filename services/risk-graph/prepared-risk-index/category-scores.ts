import type { PreparedRiskSubcategoryId, PreparedRiskSubcategoryScore } from "@/types/prepared-risk-index";
import type {
  GraphNodeId,
  OrganizationalExposureSnapshot,
  OrganizationalRiskGraph,
  PropagationPrep,
} from "@/types/risk-graph";

import { inDegreeDependsOn } from "@/services/risk-viz/dependency-helpers";

import { PREPARED_RISK_CATEGORY_WEIGHTS } from "@/services/risk-graph/prepared-risk-index/weights";

export type PreparedRiskComputationContext = {
  graph: OrganizationalRiskGraph;
  exposure: OrganizationalExposureSnapshot;
  propagation: PropagationPrep;
  dependsOnInDegree: Map<GraphNodeId, number>;
  maxDependsInDegree: number;
  nodeCount: number;
};

function clamp01(n: number): number {
  if (Number.isNaN(n)) return 0;
  return Math.min(1, Math.max(0, n));
}

function roundScore(n: number): number {
  return Math.min(100, Math.max(0, Math.round(n * 10) / 10));
}

function sub(
  id: PreparedRiskSubcategoryId,
  label: string,
  rawScore: number,
  observations: string[],
): Omit<PreparedRiskSubcategoryScore, "weight" | "weightedContribution"> {
  return { id, label, rawScore: roundScore(rawScore), observations };
}

/** Shared vendor / hub concentration */
export function scoreDependencyConcentration(ctx: PreparedRiskComputationContext) {
  const obs: string[] = [];
  let raw = 0;

  const hubN = ctx.exposure.dependencyHubs.length;
  raw += Math.min(38, hubN * 12);
  if (hubN >= 1) {
    obs.push(`${hubN} dependency hub${hubN === 1 ? "" : "s"} concentrate inbound depends_on edges.`);
  }

  const maxIn = ctx.maxDependsInDegree;
  raw += Math.min(35, Math.max(0, maxIn - 1) * 9);
  if (maxIn >= 3) {
    obs.push(`Largest chokepoint sees ${maxIn} direct upstream dependencies in the modeled graph.`);
  }

  if (ctx.exposure.highVendorConcentration) {
    raw += 18;
    obs.push("Vendor concentration flags align with shared supplier blast exposure.");
  }

  return sub(
    "dependency_concentration",
    "Dependency concentration",
    Math.min(100, raw),
    obs.length > 0 ? obs : ["Dependency fan-in is modest in the current graph slice."],
  );
}

/** Reach density from propagation prep */
export function scorePropagationExposure(ctx: PreparedRiskComputationContext) {
  const n = Math.max(1, ctx.nodeCount);
  let sumRatio = 0;
  let counted = 0;
  for (const node of ctx.graph.nodes) {
    const reach = ctx.propagation.dependencyReachability.get(node.id);
    const sz = reach?.size ?? 1;
    sumRatio += sz / n;
    counted += 1;
  }
  const meanReachRatio = counted > 0 ? sumRatio / counted : 0;
  const raw = Math.min(100, meanReachRatio * 72 + (ctx.exposure.dependencyHubs.length > 0 ? 12 : 0));

  const obs: string[] = [
    `Mean downstream reach covers about ${(meanReachRatio * 100).toFixed(0)}% of the graph per seeded hop budget (${ctx.propagation.maxDependencyHops} hops).`,
  ];
  if (meanReachRatio >= 0.45) {
    obs.push("Wide propagation envelopes mean local incidents stress many modeled hand-offs.");
  } else if (meanReachRatio <= 0.18) {
    obs.push("Propagation envelope is tight — graph may be incomplete or dependencies are shallow.");
  }

  return sub("propagation_exposure", "Propagation exposure", raw, obs);
}

export function scorePrivilegedAccessConcentration(
  ctx: PreparedRiskComputationContext,
) {
  const priv = ctx.exposure.privilegedAccessRisk;
  const raw = priv === "high" ? 76 : priv === "moderate" ? 52 : 30;
  const obs: string[] = [
    `Privileged access is modeled as ${priv} concentration risk from profiling metadata.`,
  ];
  const privNode = ctx.graph.nodes.find((x) => x.kind === "privileged_access");
  if (privNode) {
    const model = String(privNode.metadata.model ?? "");
    if (model) {
      obs.push(`Privileged access archetype: ${model.replace(/_/g, " ")}.`);
    }
  }
  return sub("privileged_access_concentration", "Privileged access concentration", raw, obs);
}

/** Low recovery confidence => high raw stress */
export function scoreRecoveryConfidence(ctx: PreparedRiskComputationContext) {
  const org = ctx.graph.nodes.find((x) => x.kind === "organization");
  const orgRes = org?.risk.resilienceScore ?? 0.52;

  const systems = ctx.graph.nodes.filter((x) => x.kind === "system");
  const workflows = ctx.graph.nodes.filter((x) => x.kind === "workflow");
  const recoverNodes = [...systems, ...workflows];
  let rcSum = 0;
  for (const x of recoverNodes) {
    rcSum += x.risk.recoveryComplexity ?? 0.48;
  }
  const meanRc = recoverNodes.length > 0 ? rcSum / recoverNodes.length : 0.48;

  const confidence = clamp01(0.55 * orgRes + 0.45 * (1 - meanRc));
  const raw = 100 * (1 - confidence);

  const obs: string[] = [
    `Organization resilience attribute contributes ${(orgRes * 100).toFixed(0)}% of the recovery-confidence blend.`,
    `Mean recovery complexity across systems/workflows is ${(meanRc * 100).toFixed(0)}% (higher complexity lowers confidence).`,
  ];

  return sub("recovery_confidence", "Recovery confidence gap", raw, obs);
}

export function scoreWorkflowFragility(ctx: PreparedRiskComputationContext) {
  const wfs = ctx.graph.nodes.filter((x) => x.kind === "workflow");
  if (wfs.length === 0) {
    return sub(
      "workflow_fragility",
      "Workflow fragility",
      28,
      ["No workflow nodes are modeled — fragility defaults to a moderate placeholder until hand-offs exist."],
    );
  }

  let depthSum = 0;
  let redSum = 0;
  for (const w of wfs) {
    depthSum += w.risk.dependencyDepth ?? 0.42;
    redSum += w.risk.redundancyLevel ?? 0.45;
  }
  const meanDepth = depthSum / wfs.length;
  const meanRed = redSum / wfs.length;
  const raw = 100 * clamp01(0.58 * meanDepth + 0.42 * (1 - meanRed));

  const obs: string[] = [
    `${wfs.length} workflow${wfs.length === 1 ? "" : "s"} average dependency depth ${(meanDepth * 100).toFixed(0)}% and redundancy ${(meanRed * 100).toFixed(0)}%.`,
  ];

  return sub("workflow_fragility", "Workflow fragility", raw, obs);
}

export function scoreVendorReliance(ctx: PreparedRiskComputationContext) {
  const vendors = ctx.graph.nodes.filter((x) => x.kind === "vendor");
  let blastSum = 0;
  for (const v of vendors) {
    blastSum += v.risk.blastRadius ?? 0.4;
  }
  const meanBlast = vendors.length > 0 ? blastSum / vendors.length : 0.4;

  let raw =
    Math.min(48, ctx.exposure.vendorNodes * 5.5) + Math.min(28, meanBlast * 38);
  if (ctx.exposure.highVendorConcentration) {
    raw += 20;
  }
  raw = Math.min(100, raw);

  const obs: string[] = [
    `${ctx.exposure.vendorNodes} vendor node${ctx.exposure.vendorNodes === 1 ? "" : "s"} modeled; mean vendor blast attribute ${(meanBlast * 100).toFixed(0)}%.`,
  ];
  if (ctx.exposure.highVendorConcentration) {
    obs.push("Vendor concentration increased modeled reliance on shared external runbooks.");
  }

  return sub("vendor_reliance", "Vendor reliance", raw, obs);
}

/** Low redundancy => high stress */
export function scoreOperationalRedundancy(ctx: PreparedRiskComputationContext) {
  const candidates = ctx.graph.nodes.filter(
    (x) => x.kind === "system" || x.kind === "workflow" || x.kind === "asset",
  );
  if (candidates.length === 0) {
    return sub(
      "operational_redundancy",
      "Operational redundancy gap",
      36,
      ["No systems, workflows, or assets carry redundancy attributes yet."],
    );
  }

  let redSum = 0;
  for (const x of candidates) {
    redSum += x.risk.redundancyLevel ?? 0.45;
  }
  const meanRed = redSum / candidates.length;
  const raw = 100 * (1 - clamp01(meanRed));

  const obs: string[] = [
    `Mean redundancy level across delivery assets is ${(meanRed * 100).toFixed(0)}% — lower values widen cascade sensitivity.`,
  ];

  return sub("operational_redundancy", "Operational redundancy gap", raw, obs);
}

/** Low resilience on controls/org => high stress */
export function scoreResiliencePosture(ctx: PreparedRiskComputationContext) {
  const controls = ctx.graph.nodes.filter((x) => x.kind === "control");
  const org = ctx.graph.nodes.find((x) => x.kind === "organization");

  const parts: number[] = [];
  if (org?.risk.resilienceScore !== undefined) {
    parts.push(org.risk.resilienceScore);
  }
  for (const c of controls) {
    if (c.risk.resilienceScore !== undefined) {
      parts.push(c.risk.resilienceScore);
    }
  }

  const meanRes = parts.length > 0 ? parts.reduce((a, b) => a + b, 0) / parts.length : 0.5;
  const raw = 100 * (1 - clamp01(meanRes));

  const obs: string[] = [
    controls.length > 0
      ? `${controls.length} control node${controls.length === 1 ? "" : "s"} feed the resilience posture blend.`
      : "No control nodes modeled — posture leans on organization-level resilience only.",
    `Blended resilience attribute sits at ${(meanRes * 100).toFixed(0)}% (higher dampens exposure).`,
  ];

  return sub("resilience_posture", "Resilience posture gap", raw, obs);
}

export function scoreComplianceAmplification(ctx: PreparedRiskComputationContext) {
  const pressure = ctx.exposure.compliancePressure;
  const base =
    pressure === "heavy"
      ? 68
      : pressure === "moderate"
        ? 46
        : pressure === "light"
          ? 26
          : 34;
  const frameworkBoost = Math.min(26, ctx.exposure.frameworkCount * 5.5);
  const raw = Math.min(100, base + frameworkBoost);

  const obs: string[] = [
    `Compliance pressure is ${pressure}; ${ctx.exposure.frameworkCount} obligation framework${ctx.exposure.frameworkCount === 1 ? "" : "s"} modeled.`,
  ];

  return sub("compliance_amplification", "Compliance amplification", raw, obs);
}

export function scoreStructuralChokepoints(ctx: PreparedRiskComputationContext) {
  const workflows = ctx.graph.nodes.filter((x) => x.kind === "workflow");
  let bottleneckWf = 0;
  for (const w of workflows) {
    const d = ctx.dependsOnInDegree.get(w.id) ?? 0;
    if (d >= 2) {
      bottleneckWf += 1;
    }
  }

  let raw = Math.min(40, ctx.exposure.dependencyHubs.length * 10);
  raw += Math.min(35, bottleneckWf * 12);
  raw += Math.min(25, Math.max(0, ctx.maxDependsInDegree - 2) * 7);
  raw = Math.min(100, raw);

  const obs: string[] = [];
  if (bottleneckWf > 0) {
    obs.push(
      `${bottleneckWf} workflow${bottleneckWf === 1 ? "" : "s"} show multiple upstream depends_on edges — hand-off bottlenecks.`,
    );
  }
  if (ctx.exposure.dependencyHubs.length > 0) {
    obs.push("Structural chokepoints align with dependency hub list from exposure computation.");
  }
  if (obs.length === 0) {
    obs.push("No strong multi-inbound workflow pattern detected in this graph slice.");
  }

  return sub("structural_chokepoints", "Structural chokepoints", raw, obs);
}

const CATEGORY_ORDER: PreparedRiskSubcategoryId[] = [
  "dependency_concentration",
  "propagation_exposure",
  "privileged_access_concentration",
  "recovery_confidence",
  "workflow_fragility",
  "vendor_reliance",
  "operational_redundancy",
  "resilience_posture",
  "compliance_amplification",
  "structural_chokepoints",
];

const SCORERS: Record<
  PreparedRiskSubcategoryId,
  (ctx: PreparedRiskComputationContext) => Omit<
    PreparedRiskSubcategoryScore,
    "weight" | "weightedContribution"
  >
> = {
  dependency_concentration: scoreDependencyConcentration,
  propagation_exposure: scorePropagationExposure,
  privileged_access_concentration: scorePrivilegedAccessConcentration,
  recovery_confidence: scoreRecoveryConfidence,
  workflow_fragility: scoreWorkflowFragility,
  vendor_reliance: scoreVendorReliance,
  operational_redundancy: scoreOperationalRedundancy,
  resilience_posture: scoreResiliencePosture,
  compliance_amplification: scoreComplianceAmplification,
  structural_chokepoints: scoreStructuralChokepoints,
};

export function buildSubcategoryScores(
  ctx: PreparedRiskComputationContext,
): PreparedRiskSubcategoryScore[] {
  return CATEGORY_ORDER.map((id) => {
    const partial = SCORERS[id](ctx);
    const weight = PREPARED_RISK_CATEGORY_WEIGHTS[id];
    const weightedContribution = Math.round(partial.rawScore * weight * 10) / 10;
    return {
      ...partial,
      weight,
      weightedContribution,
    };
  });
}

export function buildComputationContext(
  graph: OrganizationalRiskGraph,
  exposure: OrganizationalExposureSnapshot,
  propagation: PropagationPrep,
): PreparedRiskComputationContext {
  const dependsOnInDegree = inDegreeDependsOn(graph);
  let maxDependsInDegree = 0;
  for (const v of dependsOnInDegree.values()) {
    maxDependsInDegree = Math.max(maxDependsInDegree, v);
  }
  return {
    graph,
    exposure,
    propagation,
    dependsOnInDegree,
    maxDependsInDegree,
    nodeCount: graph.nodes.length,
  };
}
