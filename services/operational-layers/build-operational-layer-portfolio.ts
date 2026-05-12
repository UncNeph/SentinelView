import { buildOperationalLayerGraphContext } from "@/services/operational-layers/build-layer-graph-context";
import {
  dependencyParticipantNodeIds,
  operationalLayersForHopInGraph,
  operationalLayersForNodeInGraph,
} from "@/services/operational-layers/layer-classify";
import { OPERATIONAL_LAYER_REGISTRY } from "@/services/operational-layers/layer-registry";
import { observationsForLayer, signalMassForLayer } from "@/services/operational-layers/prepared-risk-signals";

import type {
  OperationalLayerId,
  OperationalLayerPortfolioAnalysis,
  OperationalLayerPortfolioSlice,
} from "@/types/operational-layers";
import type { PreparedRiskIndexResult } from "@/types/prepared-risk-index";
import type { GraphNodeId, OrganizationalExposureSnapshot, OrganizationalRiskGraph } from "@/types/risk-graph";

function portfolioResilienceLines(
  layerId: OperationalLayerId,
  gc: ReturnType<typeof buildOperationalLayerGraphContext>,
  prepared: PreparedRiskIndexResult,
  signalMass: number,
): string[] {
  const lines: string[] = [];
  if (layerId === "recovery" && gc.backupFragility !== "low") {
    lines.push(
      "Recovery lens reads tighter when organizational resilience scores imply uneven restore proof.",
    );
  }
  if (layerId === "vendor" && gc.exposure.highVendorConcentration) {
    lines.push("Vendor concentration stacks external calendar risk onto the same comms channels.");
  }
  if (layerId === "compliance") {
    const ca = prepared.subcategories.find((s) => s.id === "compliance_amplification");
    if (ca && ca.rawScore >= 48) {
      lines.push("Compliance amplification is material — assurance work will parallel delivery stress.");
    }
  }
  if (lines.length === 0 && signalMass > 6 && prepared.resilienceOffsets[0]) {
    lines.push(prepared.resilienceOffsets[0]);
  }
  if (lines.length === 0) {
    lines.push("This lens does not dominate modeled resilience offsets in the current slice.");
  }
  return [...new Set(lines)].slice(0, 3);
}

function portfolioCrossLayerSummary(
  gc: ReturnType<typeof buildOperationalLayerGraphContext>,
): string {
  const vc = gc.exposure.highVendorConcentration;
  const vendorCount = gc.vendorNodes.length;
  const wf = gc.workflowNodes.length;
  if (vc && vendorCount >= 2 && wf >= 1) {
    return "Vendor, workflow, and concentration lenses overlap — external outages synchronize hand-offs and leadership coordination.";
  }
  if (gc.backupFragility === "high" && wf >= 2) {
    return "Recovery and workflow layers overlap — uncertain restores extend manual delivery paths.";
  }
  if (gc.exposure.dependencyHubs.length >= 3 && wf >= 1) {
    return "Dependency hubs and workflow chains co-locate — chokepoints couple delivery with coordination load.";
  }
  return "Layer slices remain modular — cross-layer coupling is present at the level expected for a compact SMB graph.";
}

export function buildOperationalLayerPortfolioAnalysis(
  graph: OrganizationalRiskGraph,
  exposure: OrganizationalExposureSnapshot,
  prepared: PreparedRiskIndexResult,
): OperationalLayerPortfolioAnalysis {
  const gc = buildOperationalLayerGraphContext(graph, exposure);
  const depNodes = dependencyParticipantNodeIds(graph);
  const nodeIndex = new Map(graph.nodes.map((n) => [n.id, n] as const));

  const edgeParticipation = new Map<string, number>();
  for (const def of OPERATIONAL_LAYER_REGISTRY) {
    edgeParticipation.set(def.id, 0);
  }

  for (const edge of graph.edges) {
    const s = nodeIndex.get(edge.source);
    const t = nodeIndex.get(edge.target);
    if (!s || !t) continue;
    const layers = operationalLayersForHopInGraph(edge, s, t, gc);
    for (const L of layers) {
      edgeParticipation.set(L, (edgeParticipation.get(L) ?? 0) + 1);
    }
  }

  const layers: OperationalLayerPortfolioSlice[] = OPERATIONAL_LAYER_REGISTRY.map((def) => {
    const nodeIds: GraphNodeId[] =
      def.id === "dependency"
        ? [...depNodes].sort((a, b) => a.localeCompare(b))
        : graph.nodes
            .filter((n) => operationalLayersForNodeInGraph(n, gc).has(def.id))
            .map((n) => n.id)
            .sort((a, b) => a.localeCompare(b));

    const signalMass = signalMassForLayer(prepared, def.preparedRiskSignalIds);
    const observations = observationsForLayer(prepared, def.preparedRiskSignalIds, 3);
    const obsOut =
      observations.length > 0
        ? observations
        : [
            `${def.label} is modeled structurally with ${nodeIds.length} participant nodes and ${edgeParticipation.get(def.id) ?? 0} participating dependency edges.`,
          ];

    return {
      layerId: def.id,
      label: def.label,
      nodeIds,
      edgeParticipationCount: edgeParticipation.get(def.id) ?? 0,
      signalMass,
      observations: obsOut,
      resilienceInterpretation: portfolioResilienceLines(def.id, gc, prepared, signalMass),
    };
  });

  return {
    schemaVersion: "1",
    layers,
    crossLayerSummary: portfolioCrossLayerSummary(gc),
  };
}
