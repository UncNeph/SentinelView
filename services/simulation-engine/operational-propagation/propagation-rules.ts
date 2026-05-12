import { crossLayerAmplificationMultiplier } from "@/services/operational-layers/cross-layer-amplification";
import { operationalLayersForHopInGraph } from "@/services/operational-layers/layer-classify";

import type { OperationalLayerGraphContext } from "@/services/operational-layers/build-layer-graph-context";
import type { SimulationContext } from "@/services/simulation-engine/context";

import type { GraphEdge, GraphNode, GraphNodeId } from "@/types/risk-graph";

const BASE_TRANSFER: Record<GraphEdge["kind"], number> = {
  depends_on: 0.94,
  connected_to: 0.76,
  accesses: 0.86,
  impacts: 0.9,
  managed_by: 0,
  member_of: 0,
  monitored_by: 0,
  owns: 0,
  protects: 0,
  supports: 0,
};

function clampStrain(n: number): number {
  return Math.min(5, Math.max(0, n));
}

function seedTouchesWorkforce(seedId: GraphNodeId, ctx: SimulationContext): boolean {
  const n = ctx.graph.nodes.find((x) => x.id === seedId);
  return n?.kind === "user" || ctx.derived.userNodes.some((u) => u.id === seedId);
}

/**
 * Deterministic relationship transfer coefficient before resilience and structural amplifiers.
 */
export function baseEdgeTransfer(edge: GraphEdge): number {
  const base = BASE_TRANSFER[edge.kind] ?? 0;
  if (base <= 0) return 0;
  const crit = String(edge.metadata.criticality ?? "").toLowerCase();
  const bump = crit === "high" ? 1.06 : crit === "medium" ? 1.03 : 1;
  return base * bump;
}

export type TransferBreakdown = {
  afterBase: number;
  amplification: number;
  dampening: number;
};

/**
 * Modular strain transfer for one propagation hop — operational stress, not adversarial pathing.
 */
export function transferOperationalStrain(
  parentStrain: number,
  edge: GraphEdge,
  sourceNode: GraphNode,
  targetNode: GraphNode,
  ctx: SimulationContext,
  seedId: GraphNodeId,
  sortedSeeds: readonly GraphNodeId[],
  layerGc: OperationalLayerGraphContext,
): { strain: number; breakdown: TransferBreakdown } {
  const base = baseEdgeTransfer(edge);
  if (base <= 0) {
    return {
      strain: 0,
      breakdown: { afterBase: 0, amplification: 1, dampening: 1 },
    };
  }

  let afterBase = parentStrain * base;

  let amplification = 1;

  const crit = targetNode.risk.operationalCriticality ?? 0;
  if (crit > 0) {
    amplification *= 1 + 0.14 * crit;
  }

  const hubSet = new Set(ctx.analysis.exposure.dependencyHubs);
  if (hubSet.has(targetNode.id)) {
    amplification *= 1.09;
  }

  if (targetNode.kind === "vendor" && ctx.analysis.exposure.highVendorConcentration) {
    amplification *= 1.08;
  }

  if (targetNode.kind === "privileged_access") {
    const priv = ctx.analysis.exposure.privilegedAccessRisk;
    const overlap =
      sortedSeeds.some((s) => seedTouchesWorkforce(s, ctx)) || seedTouchesWorkforce(seedId, ctx);
    if (overlap) {
      amplification *= priv === "high" ? 1.12 : priv === "moderate" ? 1.07 : 1.04;
    }
  }

  if (
    (targetNode.kind === "system" || targetNode.kind === "workflow") &&
    ctx.derived.backupFragility === "high"
  ) {
    const rc = targetNode.risk.recoveryComplexity ?? 0.45;
    amplification *= 1 + 0.1 * rc;
  }

  if (targetNode.kind === "workflow") {
    const depth = targetNode.risk.dependencyDepth ?? 0;
    if (depth >= 0.55) {
      amplification *= 1.06;
    }
  }

  const hopLayers = operationalLayersForHopInGraph(edge, sourceNode, targetNode, layerGc);
  amplification *= crossLayerAmplificationMultiplier(hopLayers, ctx);

  let dampening = 1;

  const res = targetNode.risk.resilienceScore;
  if (res !== undefined && res > 0) {
    dampening *= Math.max(0.58, 1 - 0.38 * res);
  }

  if (targetNode.kind === "control") {
    dampening *= 0.74;
  }

  const combined = afterBase * amplification * dampening;
  return {
    strain: clampStrain(combined),
    breakdown: { afterBase, amplification, dampening },
  };
}

export function initialSeedStrain(node: GraphNode | undefined): number {
  if (!node) return 1;
  switch (node.kind) {
    case "vendor":
      return 1.16;
    case "system":
      return 1.12;
    case "workflow":
      return 1.05;
    case "organization":
      return 1.08;
    case "privileged_access":
      return 1.14;
    case "user":
      return 1;
    default:
      return 1;
  }
}
