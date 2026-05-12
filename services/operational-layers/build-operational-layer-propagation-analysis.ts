import { operationalLayerGraphContextFromSimulation } from "@/services/operational-layers/build-layer-graph-context";
import { operationalLayersForNodeInGraph } from "@/services/operational-layers/layer-classify";
import { OPERATIONAL_LAYER_REGISTRY } from "@/services/operational-layers/layer-registry";
import { observationsForLayer, signalMassForLayer } from "@/services/operational-layers/prepared-risk-signals";

import type { SimulationContext } from "@/services/simulation-engine/context";

import type {
  OperationalLayerId,
  OperationalLayerPropagationAnalysis,
  OperationalLayerPropagationSlice,
} from "@/types/operational-layers";
import type { OperationalStrainByNode } from "@/types/operational-propagation";
import type { GraphNodeId } from "@/types/risk-graph";

function propagationResilienceLines(
  layerId: OperationalLayerId,
  ctx: SimulationContext,
  signalMass: number,
): string[] {
  const prepared = ctx.analysis.scores.preparedRiskIndex;
  const lines: string[] = [];
  if (layerId === "recovery" && ctx.derived.backupFragility !== "low") {
    lines.push("Recovery layer dampening is limited while backup proof remains uneven.");
  }
  if (layerId === "vendor" && ctx.analysis.exposure.highVendorConcentration) {
    lines.push("Vendor resilience is shared — offsets apply portfolio-wide rather than per relationship.");
  }
  if (layerId === "identity" && ctx.analysis.exposure.privilegedAccessRisk === "high") {
    lines.push("Identity and privileged posture are co-stressed — containment adds verification drag.");
  }
  if (lines.length === 0 && signalMass > 6 && prepared.resilienceOffsets[0]) {
    lines.push(prepared.resilienceOffsets[0]);
  }
  if (lines.length === 0) {
    lines.push("Resilience interpretation for this lens follows the global portfolio offsets.");
  }
  return [...new Set(lines)].slice(0, 3);
}

function propagationCrossLayerSummary(
  ctx: SimulationContext,
  ranked: readonly { id: OperationalLayerId; strain: number }[],
): string {
  const ids = new Set(ranked.filter((r) => r.strain >= 0.08).map((r) => r.id));
  if (ids.has("vendor") && ids.has("workflow") && ids.has("recovery")) {
    return "This run couples vendor, workflow, and recovery lenses — incident calendars and manual workarounds reinforce.";
  }
  if (ids.has("identity") && ids.has("workflow") && ctx.derived.weakIdentityPosture) {
    return "Identity and workflow lenses co-activate — credential hygiene stress extends into delivery queues.";
  }
  if (ids.has("compliance") && ids.has("vendor")) {
    return "Compliance and vendor lenses overlap — third-party evidence requests track external incident windows.";
  }
  return "Cross-layer amplification stayed within normal bounds for the modeled scenario footprint.";
}

export function buildOperationalLayerPropagationAnalysis(
  ctx: SimulationContext,
  strainByNode: OperationalStrainByNode,
  affectedNodeIds: readonly GraphNodeId[],
): OperationalLayerPropagationAnalysis {
  const gc = operationalLayerGraphContextFromSimulation(ctx);
  const prepared = ctx.analysis.scores.preparedRiskIndex;
  const nodeIndex = new Map(ctx.graph.nodes.map((n) => [n.id, n] as const));

  const strainByLayer = new Map<OperationalLayerId, { mass: number; nodes: Set<GraphNodeId> }>();
  for (const def of OPERATIONAL_LAYER_REGISTRY) {
    strainByLayer.set(def.id, { mass: 0, nodes: new Set() });
  }

  for (const id of affectedNodeIds) {
    const node = nodeIndex.get(id);
    const row = strainByNode[id];
    if (!node || !row) continue;
    const layers = operationalLayersForNodeInGraph(node, gc);
    const denom = Math.max(1, layers.size);
    const frac = row.strain / denom;
    for (const L of layers) {
      const rec = strainByLayer.get(L)!;
      rec.mass += frac;
      rec.nodes.add(id);
    }
  }

  const byLayer: OperationalLayerPropagationSlice[] = OPERATIONAL_LAYER_REGISTRY.map((def) => {
    const rec = strainByLayer.get(def.id)!;
    const signalMass = signalMassForLayer(prepared, def.preparedRiskSignalIds);
    const explanatoryLines: string[] = [];
    if (rec.mass > 0) {
      explanatoryLines.push(
        `Layer strain budget ≈ ${rec.mass.toFixed(2)} (fractional allocation across ${rec.nodes.size} affected nodes).`,
      );
    } else {
      explanatoryLines.push("This lens did not accumulate fractional strain on the modeled scenario footprint.");
    }
    const obs = observationsForLayer(prepared, def.preparedRiskSignalIds, 1);
    if (obs[0]) {
      explanatoryLines.push(`Portfolio signal: ${obs[0]}`);
    }

    return {
      layerId: def.id,
      label: def.label,
      aggregateStrain: Math.round(rec.mass * 100) / 100,
      affectedNodeCount: rec.nodes.size,
      signalMass,
      explanatoryLines,
      resilienceInterpretation: propagationResilienceLines(def.id, ctx, signalMass),
    };
  });

  const ranked = [...byLayer]
    .map((s) => ({ id: s.layerId, strain: s.aggregateStrain }))
    .sort((a, b) => b.strain - a.strain || a.id.localeCompare(b.id));

  const dominantLayerIds = ranked.filter((r) => r.strain >= 0.05).slice(0, 4).map((r) => r.id);

  return {
    schemaVersion: "1",
    byLayer,
    dominantLayerIds,
    crossLayerPropagationSummary: propagationCrossLayerSummary(ctx, ranked),
  };
}
