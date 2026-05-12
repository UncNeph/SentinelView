import { operationalLayerGraphContextFromSimulation } from "@/services/operational-layers/build-layer-graph-context";
import { buildOperationalLayerPropagationAnalysis } from "@/services/operational-layers/build-operational-layer-propagation-analysis";

import type { SimulationContext } from "@/services/simulation-engine/context";
import {
  baseEdgeTransfer,
  initialSeedStrain,
  transferOperationalStrain,
} from "@/services/simulation-engine/operational-propagation/propagation-rules";

import type {
  OperationalPropagationExplanation,
  OperationalPropagationResult,
  OperationalStrainByNode,
  PropagationFactorEvent,
  TraversedEdgeFootprint,
} from "@/types/operational-propagation";
import type { GraphEdgeKind, GraphNodeId, OrganizationalRiskGraph } from "@/types/risk-graph";

const PROPAGATION_KINDS = new Set<GraphEdgeKind>([
  "depends_on",
  "connected_to",
  "accesses",
  "impacts",
]);

function sortIds(ids: Iterable<GraphNodeId>): GraphNodeId[] {
  return [...new Set(ids)].sort((a, b) => a.localeCompare(b));
}

function nodeKey(seed: GraphNodeId, node: GraphNodeId): string {
  return `${seed}\t${node}`;
}

function buildNodeIndex(graph: OrganizationalRiskGraph) {
  return new Map(graph.nodes.map((n) => [n.id, n] as const));
}

function collectExplanation(
  ctx: SimulationContext,
  seeds: readonly GraphNodeId[],
  strainByNode: OperationalStrainByNode,
  affected: GraphNodeId[],
  hubNodes: Set<GraphNodeId>,
  vendorsTouched: Set<GraphNodeId>,
  privilegedTouched: boolean,
  controlDampened: boolean,
  blastScore: number,
  strainIndex: number,
): OperationalPropagationExplanation {
  const idSet = new Set(ctx.graph.nodes.map((n) => n.id));
  const seedLabels = seeds
    .filter((s) => idSet.has(s))
    .map((s) => ctx.graph.nodes.find((n) => n.id === s)?.label ?? s);

  const originSummary = [
    `Modeled disruption originates at ${seeds.length} anchor node${seeds.length === 1 ? "" : "s"}: ${seedLabels.slice(0, 6).join(", ")}${seedLabels.length > 6 ? "…" : ""}.`,
    "Strain spreads along operational dependencies (delivery, access, and impact relationships) — not along threat graphs.",
  ].join(" ");

  const widening: string[] = [];
  if (affected.length > seeds.length) {
    widening.push(
      `Propagation widened because ${affected.length} modeled elements sit within the dependency window — strain follows supply, access, and hand-off edges rather than staying at the initial anchor.`,
    );
  }
  if (hubNodes.size > 0) {
    const labels = [...hubNodes]
      .map((id) => ctx.graph.nodes.find((n) => n.id === id)?.label ?? id)
      .slice(0, 4);
    widening.push(
      `Shared dependency hubs (${labels.join(", ")}) concentrate coordination load, so multiple teams queue behind the same structural bottleneck.`,
    );
  }
  if (vendorsTouched.size >= 2 && ctx.analysis.exposure.highVendorConcentration) {
    widening.push(
      "Vendor concentration amplifies calendar risk: several relationships share the same outage and recovery runbook surface area.",
    );
  }
  if (privilegedTouched && ctx.analysis.exposure.privilegedAccessRisk !== "low") {
    widening.push(
      "Privileged access overlap increases operational fragility — break-glass and admin paths add verification steps while work is paused.",
    );
  }
  if (widening.length === 0) {
    widening.push(
      "The cascade stayed shallow because the graph is sparse at the modeled depth, or resilience and dampening absorbed most transfer.",
    );
  }

  const amplification: PropagationFactorEvent[] = [];
  const dampening: PropagationFactorEvent[] = [];

  for (const id of affected) {
    const node = ctx.graph.nodes.find((n) => n.id === id);
    if (!node) continue;
    const crit = node.risk.operationalCriticality ?? 0;
    if (crit > 0.35) {
      amplification.push({
        ruleId: "dependency_criticality",
        ruleKind: "dependency_amplification",
        nodeId: id,
        label: `${node.label} carries high modeled operational criticality, so downstream strain inherits a wider delivery impact.`,
        factor: 1 + 0.14 * crit,
      });
    }
    if (hubNodes.has(id)) {
      amplification.push({
        ruleId: "workflow_bottleneck_hub",
        ruleKind: "workflow_bottleneck",
        nodeId: id,
        label: `${node.label} is a dependency hub — multiple inbound depends_on edges fan coordination work through a single choke point.`,
        factor: 1.09,
      });
    }
    if (node.kind === "vendor" && ctx.analysis.exposure.highVendorConcentration) {
      amplification.push({
        ruleId: "shared_vendor_concentration",
        ruleKind: "concentration_escalation",
        nodeId: id,
        label: `${node.label} sits in a concentrated vendor posture; parallel teams inherit the same external recovery cadence.`,
        factor: 1.08,
      });
    }
    if (node.kind === "privileged_access" && ctx.analysis.exposure.privilegedAccessRisk !== "low") {
      amplification.push({
        ruleId: "privileged_access_overlap",
        ruleKind: "coordination_load",
        nodeId: id,
        label: `${node.label} concentrates elevated-access workflows — verification and session hygiene slow adjacent delivery.`,
        factor: ctx.analysis.exposure.privilegedAccessRisk === "high" ? 1.12 : 1.07,
      });
    }
    if (
      (node.kind === "system" || node.kind === "workflow") &&
      ctx.derived.backupFragility === "high"
    ) {
      amplification.push({
        ruleId: "recovery_dependency_fragility",
        ruleKind: "recovery_fragility",
        nodeId: id,
        label: `${node.label} inherits recovery fragility — restore sequencing and validation extend the operational pause.`,
        factor: 1 + 0.1 * (node.risk.recoveryComplexity ?? 0.45),
      });
    }
    const res = node.risk.resilienceScore;
    if (res !== undefined && res > 0.2) {
      dampening.push({
        ruleId: "node_resilience",
        ruleKind: "resilience_dampening",
        nodeId: id,
        label: `${node.label} carries a higher modeled resilience score, absorbing part of the transferred strain.`,
        factor: Math.max(0.58, 1 - 0.38 * res),
      });
    }
    if (node.kind === "control") {
      dampening.push({
        ruleId: "control_interlock",
        ruleKind: "resilience_dampening",
        nodeId: id,
        label: `${node.label} behaves as a control interlock — governance steps intentionally throttle runaway cascade speed.`,
        factor: 0.74,
      });
    }
  }

  const dedupe = <T extends PropagationFactorEvent>(items: T[], key: (x: T) => string) => {
    const seen = new Set<string>();
    const out: T[] = [];
    for (const it of items.sort((a, b) => key(a).localeCompare(key(b)))) {
      const k = key(it);
      if (seen.has(k)) continue;
      seen.add(k);
      out.push(it);
    }
    return out;
  };

  const ampOut = dedupe(amplification, (e) => `${e.ruleId}:${e.nodeId}`);
  const dampOut = dedupe(dampening, (e) => `${e.ruleId}:${e.nodeId}`);

  const finalBlastRationale = [
    `Blast radius settled at ${blastScore}/100 after accumulating strain across ${affected.length} nodes (operational strain index ${strainIndex.toFixed(2)}/5).`,
    controlDampened
      ? "Governance and control nodes trimmed peak cascade speed."
      : "Few explicit control nodes intercepted the cascade in this slice of the graph.",
    ctx.analysis.exposure.highVendorConcentration
      ? "Vendor concentration nudged the score upward because external dependencies synchronize failure modes."
      : "Vendor concentration was not flagged as acute in the exposure snapshot.",
  ].join(" ");

  return {
    origin: { seedNodeIds: [...seeds], summary: originSummary },
    whyPropagationWidened: widening,
    amplification: ampOut.slice(0, 14),
    dampening: dampOut.slice(0, 14),
    finalBlastRationale,
  };
}

/**
 * Weighted operational propagation with explainable amplification, concentration, and dampening.
 */
export function computeOperationalPropagation(
  ctx: SimulationContext,
  seeds: readonly GraphNodeId[],
): OperationalPropagationResult {
  const maxDepth = ctx.analysis.propagation.maxDependencyHops;
  const sortedSeeds = sortIds(seeds);
  const nodeIndex = buildNodeIndex(ctx.graph);
  const totalNodes = Math.max(1, ctx.graph.nodes.length);

  const layers: Array<Map<string, number>> = [];
  for (let r = 0; r <= maxDepth; r += 1) {
    layers.push(new Map());
  }

  const layerGc = operationalLayerGraphContextFromSimulation(ctx);

  for (const s of sortedSeeds) {
    const node = nodeIndex.get(s);
    layers[0].set(nodeKey(s, s), initialSeedStrain(node));
  }

  const edgeCounts = new Map<string, { count: number; transferSum: number }>();

  for (let r = 1; r <= maxDepth; r += 1) {
    const prev = layers[r - 1];
    const curr = layers[r];
    const edges = [...ctx.graph.edges]
      .filter((e) => PROPAGATION_KINDS.has(e.kind) && baseEdgeTransfer(e) > 0)
      .sort((a, b) => a.source.localeCompare(b.source) || a.target.localeCompare(b.target) || a.id.localeCompare(b.id));

    for (const edge of edges) {
      const sourceNode = nodeIndex.get(edge.source);
      const targetNode = nodeIndex.get(edge.target);
      if (!sourceNode || !targetNode) continue;

      for (const seed of sortedSeeds) {
        const prevStrain = prev.get(nodeKey(seed, edge.source));
        if (prevStrain === undefined) continue;

        const { strain } = transferOperationalStrain(
          prevStrain,
          edge,
          sourceNode,
          targetNode,
          ctx,
          seed,
          sortedSeeds,
          layerGc,
        );
        if (strain <= 0) continue;

        const k = nodeKey(seed, edge.target);
        const prevBest = curr.get(k) ?? 0;
        if (strain > prevBest) {
          curr.set(k, strain);
          const rec = edgeCounts.get(edge.id) ?? { count: 0, transferSum: 0 };
          rec.count += 1;
          rec.transferSum += baseEdgeTransfer(edge);
          edgeCounts.set(edge.id, rec);
        }
      }
    }
  }

  const finalBySeedNode = new Map<string, number>();
  for (let r = 0; r <= maxDepth; r += 1) {
    for (const [k, val] of layers[r]) {
      finalBySeedNode.set(k, Math.max(finalBySeedNode.get(k) ?? 0, val));
    }
  }

  const strainByNode: OperationalStrainByNode = {};
  const peakByNode = new Map<GraphNodeId, Map<GraphNodeId, number>>();
  const minDepthByNode = new Map<GraphNodeId, number>();

  for (const [k, val] of finalBySeedNode) {
    const [seed, node] = k.split("\t") as [GraphNodeId, GraphNodeId];
    if (!peakByNode.has(node)) peakByNode.set(node, new Map());
    peakByNode.get(node)!.set(seed, Math.max(peakByNode.get(node)!.get(seed) ?? 0, val));
  }

  for (let r = 0; r <= maxDepth; r += 1) {
    for (const [k] of layers[r]) {
      const [, node] = k.split("\t") as [GraphNodeId, GraphNodeId];
      const d = minDepthByNode.get(node);
      if (d === undefined || r < d) {
        minDepthByNode.set(node, r);
      }
    }
  }

  const affectedSet = new Set<GraphNodeId>(peakByNode.keys());
  const affectedNodeIds = sortIds(affectedSet);

  let strainMass = 0;
  const hubSet = new Set(ctx.analysis.exposure.dependencyHubs);
  const vendorsTouched = new Set<GraphNodeId>();
  let privilegedTouched = false;
  let controlDampened = false;

  for (const id of affectedNodeIds) {
    const peaks = peakByNode.get(id)!;
    const peakBySeed: Record<GraphNodeId, number> = {};
    let maxPeak = 0;
    for (const [s, v] of [...peaks].sort((a, b) => a[0].localeCompare(b[0]))) {
      peakBySeed[s] = v;
      maxPeak = Math.max(maxPeak, v);
    }
    strainByNode[id] = {
      minDepth: minDepthByNode.get(id) ?? 0,
      strain: maxPeak,
      peakBySeed,
    };
    strainMass += maxPeak;

    const n = nodeIndex.get(id);
    if (n?.kind === "vendor") vendorsTouched.add(id);
    if (n?.kind === "privileged_access") privilegedTouched = true;
    if (n?.kind === "control") controlDampened = true;
  }

  const affectedCount = affectedNodeIds.length;
  const operationalStrainIndex =
    affectedCount > 0 ? Math.min(5, strainMass / affectedCount) : 0;

  let criticalInScope = 0;
  for (const id of affectedNodeIds) {
    const n = nodeIndex.get(id);
    if (n?.kind === "system" && String(n.metadata.criticality ?? "") === "critical") {
      criticalInScope += 1;
    }
  }

  const coverage = affectedCount / totalNodes;
  const coveragePts = Math.min(38, Math.round(coverage * 52));
  const strainPts = Math.min(28, Math.round(operationalStrainIndex * 5.2));
  const criticalPts = Math.min(18, criticalInScope * 6);
  const concentrationPts =
    (ctx.analysis.exposure.highVendorConcentration ? 7 : 0) +
    (hubSet.size > 0 && affectedNodeIds.some((id) => hubSet.has(id)) ? 5 : 0);
  const dampenRebate = controlDampened ? 6 : 0;

  const blastScore = Math.min(
    100,
    Math.max(0, coveragePts + strainPts + criticalPts + concentrationPts - dampenRebate),
  );

  const blastSummary = [
    `Roughly ${affectedCount} of ${totalNodes} modeled nodes carry non-zero operational strain within ${maxDepth} hops.`,
    `Aggregate strain index ${operationalStrainIndex.toFixed(2)}/5 feeds the blast score together with coverage, critical systems in scope (${criticalInScope}), and concentration posture.`,
  ].join(" ");

  const edgeFootprints: TraversedEdgeFootprint[] = [];
  for (const edge of ctx.graph.edges) {
    const rec = edgeCounts.get(edge.id);
    if (!rec || rec.count === 0) continue;
    edgeFootprints.push({
      edgeId: edge.id,
      kind: edge.kind,
      source: edge.source,
      target: edge.target,
      traversalCount: rec.count,
      meanTransfer: rec.count > 0 ? rec.transferSum / rec.count : 0,
    });
  }
  edgeFootprints.sort((a, b) => b.traversalCount - a.traversalCount || a.edgeId.localeCompare(b.edgeId));

  const touchedHubs = new Set<GraphNodeId>();
  for (const id of affectedNodeIds) {
    if (hubSet.has(id)) touchedHubs.add(id);
  }

  const explanation = collectExplanation(
    ctx,
    sortedSeeds,
    strainByNode,
    affectedNodeIds,
    touchedHubs,
    vendorsTouched,
    privilegedTouched,
    controlDampened,
    blastScore,
    operationalStrainIndex,
  );

  const operationalLayerAnalysis = buildOperationalLayerPropagationAnalysis(
    ctx,
    strainByNode,
    affectedNodeIds,
  );

  return {
    schemaVersion: "1",
    maxDepth,
    affectedNodeIds,
    strainByNode,
    edgeFootprints: edgeFootprints.slice(0, 40),
    operationalStrainIndex: Math.round(operationalStrainIndex * 100) / 100,
    blastRadius: {
      score: blastScore,
      affectedCount,
      summary: blastSummary,
    },
    explanation,
    operationalLayerAnalysis,
  };
}
