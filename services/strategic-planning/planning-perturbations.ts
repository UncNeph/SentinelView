import "server-only";

import { computeOrganizationalExposure } from "@/services/risk-graph/exposure";

import type { OrganizationalRiskGraph } from "@/types/risk-graph";
import type { ModeledChangeLine, PlanningHypothesisId } from "@/types/strategic-planning";

function cloneGraph(graph: OrganizationalRiskGraph): OrganizationalRiskGraph {
  return structuredClone(graph) as OrganizationalRiskGraph;
}

function clamp01(x: number): number {
  return Math.min(1, Math.max(0, x));
}

function mapNodes(
  graph: OrganizationalRiskGraph,
  predicate: (n: (typeof graph.nodes)[0]) => boolean,
  mapFn: (n: (typeof graph.nodes)[0]) => (typeof graph.nodes)[0],
): OrganizationalRiskGraph {
  return {
    ...graph,
    nodes: graph.nodes.map((n) => (predicate(n) ? mapFn(structuredClone(n)) : n)),
  };
}

export function applyPlanningHypothesis(
  hypothesisId: PlanningHypothesisId,
  sourceGraph: OrganizationalRiskGraph,
): { graph: OrganizationalRiskGraph; modeledChanges: ModeledChangeLine[] } {
  const graph = cloneGraph(sourceGraph);
  const lines: ModeledChangeLine[] = [];

  switch (hypothesisId) {
    case "planning_privileged_segmentation": {
      if (!graph.nodes.some((n) => n.kind === "privileged_access")) {
        lines.push({
          aspect: "Privileged posture",
          detail: "No privileged_access node is modeled — graph left unchanged for this hypothesis.",
        });
        return { graph, modeledChanges: lines };
      }
      const next = mapNodes(
        graph,
        (n) => n.kind === "privileged_access",
        (n) => {
          n.metadata = { ...n.metadata, model: "pam_or_equivalent" };
          const ex = n.risk.exploitability ?? 0.45;
          n.risk = { ...n.risk, exploitability: clamp01(ex - 0.14) };
          return n;
        },
      );
      lines.push({
        aspect: "Privileged posture",
        detail:
          "Set privileged_access metadata model to pam_or_equivalent and reduced exploitability by 0.14 (clamped 0–1).",
      });
      return { graph: next, modeledChanges: lines };
    }
    case "planning_backup_validation": {
      const next = mapNodes(
        graph,
        (n) => n.kind === "organization",
        (n) => {
          const r = n.risk.resilienceScore ?? 0.55;
          n.risk = { ...n.risk, resilienceScore: clamp01(r + 0.09) };
          return n;
        },
      );
      lines.push({
        aspect: "Organizational resilience",
        detail:
          "Increased organization node resilienceScore by +0.09 (capped at 1.0) as a proxy for stronger backup validation evidence.",
      });
      return { graph: next, modeledChanges: lines };
    }
    case "planning_vendor_concentration": {
      const vendorNodes = graph.nodes.filter((n) => n.kind === "vendor");
      if (vendorNodes.length === 0) {
        lines.push({
          aspect: "Vendors",
          detail: "No vendor nodes modeled — graph left unchanged for this hypothesis.",
        });
        return { graph, modeledChanges: lines };
      }
      const vendors = [...graph.nodes]
        .filter((n) => n.kind === "vendor")
        .sort(
          (a, b) =>
            (b.risk.blastRadius ?? 0) - (a.risk.blastRadius ?? 0) || a.id.localeCompare(b.id),
        )
        .slice(0, 3)
        .map((v) => v.id);
      const next = mapNodes(
        graph,
        (n) => vendors.includes(n.id),
        (n) => {
          const b = n.risk.blastRadius ?? 0.4;
          const c = n.risk.operationalCriticality ?? 0.45;
          n.risk = {
            ...n.risk,
            blastRadius: clamp01(b * 0.88),
            operationalCriticality: clamp01(c * 0.93),
          };
          return n;
        },
      );
      lines.push({
        aspect: "Top vendors by blast signal",
        detail: `Adjusted blastRadius ×0.88 and operationalCriticality ×0.93 on up to three vendors: ${vendors.join(", ") || "none found"}.`,
      });
      return { graph: next, modeledChanges: lines };
    }
    case "planning_dependency_hub_relief": {
      const exposure = computeOrganizationalExposure(graph);
      const hubIds = [...exposure.dependencyHubs];
      const next = mapNodes(
        graph,
        (n) => hubIds.includes(n.id),
        (n) => {
          const c = n.risk.operationalCriticality ?? 0.5;
          n.risk = { ...n.risk, operationalCriticality: clamp01(c * 0.92) };
          return n;
        },
      );
      lines.push({
        aspect: "Dependency hubs",
        detail: `Reduced operationalCriticality ×0.92 on modeled hub nodes: ${hubIds.join(", ") || "none listed"}.`,
      });
      return { graph: next, modeledChanges: lines };
    }
    case "planning_control_investment": {
      const next = mapNodes(
        graph,
        (n) => n.kind === "control",
        (n) => {
          const r = n.risk.resilienceScore ?? 0.5;
          n.risk = { ...n.risk, resilienceScore: clamp01(r + 0.06) };
          return n;
        },
      );
      lines.push({
        aspect: "Controls",
        detail: "Increased resilienceScore by +0.06 (capped) on every control node as an investment proxy.",
      });
      return { graph: next, modeledChanges: lines };
    }
    case "planning_workflow_deconcentration": {
      const next = mapNodes(
        graph,
        (n) => n.kind === "workflow",
        (n) => {
          const c = n.risk.operationalCriticality ?? 0.45;
          n.risk = { ...n.risk, operationalCriticality: clamp01(c * 0.94) };
          return n;
        },
      );
      lines.push({
        aspect: "Workflows",
        detail: "Scaled operationalCriticality ×0.94 on all workflow nodes — restructuring sensitivity read.",
      });
      return { graph: next, modeledChanges: lines };
    }
    case "planning_dependency_edge_relief": {
      const exposure = computeOrganizationalExposure(graph);
      const hub = exposure.dependencyHubs[0];
      if (!hub) {
        lines.push({
          aspect: "Graph edit",
          detail: "No dependency hub detected — graph unchanged for this hypothesis.",
        });
        return { graph, modeledChanges: lines };
      }
      const inbound = graph.edges.filter((e) => e.kind === "depends_on" && e.target === hub);
      if (inbound.length < 2) {
        lines.push({
          aspect: "Graph edit",
          detail: `Hub ${hub} has fewer than two inbound depends_on edges — no edge removed (stability guard).`,
        });
        return { graph, modeledChanges: lines };
      }
      const toDrop = [...inbound].sort((a, b) => a.id.localeCompare(b.id))[0]!;
      const next: OrganizationalRiskGraph = {
        ...graph,
        edges: graph.edges.filter((e) => e.id !== toDrop.id),
      };
      lines.push({
        aspect: "Propagation graph",
        detail: `Removed single depends_on edge ${toDrop.id} into hub ${hub} (lowest edge id among inbound ties).`,
      });
      return { graph: next, modeledChanges: lines };
    }
  }
}
