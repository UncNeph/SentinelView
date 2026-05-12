import { organizationNodeId, userNodeId, assetNodeId, controlNodeId, vendorNodeId, systemArchetypeNodeId, workflowNodeId, privilegedPostureNodeId, complianceObligationNodeId } from "@/services/risk-graph/node-ids";
import { resolveGraphNodeId, slugifyEntityLabel } from "@/services/risk-graph/entity-resolution";
import { normalizeEdgeKind } from "@/services/risk-graph/edge-utils";
import {
  tokenizeVendorList,
  type ParsedOperationalProfile,
} from "@/services/risk-graph/profiling-adapters";

import type { Organization, Profile, Tables } from "@/types/database";
import type { AssetCategorization } from "@/types/operational-profile";
import type {
  GraphEdge,
  GraphNode,
  GraphNodeId,
  OrganizationalRiskGraph,
  RiskAttributes,
} from "@/types/risk-graph";

type AssetRow = Tables<"assets">;
type ControlRow = Tables<"controls">;
type DependencyRow = Tables<"dependencies">;

type ArchetypeKey = keyof Omit<AssetCategorization, "notes">;

export type OrganizationalRiskGraphSource = {
  organization: Organization;
  profiles: readonly Profile[];
  assets: readonly AssetRow[];
  controls: readonly ControlRow[];
  dependencies: readonly DependencyRow[];
  operationalProfile: ParsedOperationalProfile | null;
  generatedAt: string;
};

type MutableGraph = {
  nodes: Map<GraphNodeId, GraphNode>;
  edges: GraphEdge[];
};

function upsertNode(map: Map<GraphNodeId, GraphNode>, node: GraphNode) {
  map.set(node.id, node);
}

function pushEdge(g: MutableGraph, edge: Omit<GraphEdge, "id">) {
  g.edges.push({
    id: `edge:${g.edges.length}`,
    ...edge,
  });
}

function criticalityToRisk(criticality: "none" | "supporting" | "critical"): RiskAttributes {
  if (criticality === "critical") {
    return {
      operationalCriticality: 0.95,
      blastRadius: 0.85,
      exploitability: 0.55,
      resilienceScore: 0.35,
    };
  }
  if (criticality === "supporting") {
    return {
      operationalCriticality: 0.65,
      blastRadius: 0.45,
      exploitability: 0.45,
      resilienceScore: 0.5,
    };
  }
  return {
    operationalCriticality: 0.15,
    blastRadius: 0.1,
    exploitability: 0.35,
    resilienceScore: 0.7,
  };
}

function mfaModifier(
  coverage: NonNullable<ParsedOperationalProfile["security"]>["mfa_coverage"],
): number {
  switch (coverage) {
    case "none":
      return 0.85;
    case "partial":
      return 0.65;
    case "most":
      return 0.45;
    case "full":
      return 0.25;
    default:
      return 0.55;
  }
}

function backupResilience(
  posture: NonNullable<ParsedOperationalProfile["security"]>["backup_posture"],
): number {
  switch (posture) {
    case "adhoc":
      return 0.25;
    case "documented_untested":
      return 0.45;
    case "tested_restores":
      return 0.7;
    case "continuous":
      return 0.9;
    default:
      return 0.45;
  }
}

const ARCHETYPE_WORKFLOW_MAP: Record<ArchetypeKey, string> = {
  erp: "revenue-delivery",
  identity_email: "identity-access",
  customer_facing_apps: "customer-operations",
  data_platform: "data-insight",
  finance_systems: "finance-close",
};

export function buildOrganizationalRiskGraph(
  source: OrganizationalRiskGraphSource,
): OrganizationalRiskGraph {
  const g: MutableGraph = { nodes: new Map(), edges: [] };
  const orgId = source.organization.id;
  const orgNode: GraphNodeId = organizationNodeId(orgId);

  const orgRisk: RiskAttributes = {
    operationalCriticality: 1,
    complianceExposure: 0.45,
    blastRadius: 0.55,
    exploitability: 0.4,
    resilienceScore: 0.55,
    recoveryComplexity: 0.5,
    redundancyLevel: 0.45,
  };

  if (source.operationalProfile?.security) {
    orgRisk.resilienceScore = backupResilience(
      source.operationalProfile.security.backup_posture,
    );
  }

  upsertNode(g.nodes, {
    id: orgNode,
    kind: "organization",
    label: source.organization.name,
    metadata: {
      industry: source.organization.industry ?? "",
      employeeCount:
        source.organization.employee_count != null
          ? String(source.organization.employee_count)
          : "",
    },
    risk: orgRisk,
  });

  const sortedProfiles = [...source.profiles].sort((a, b) => a.id.localeCompare(b.id));
  for (const profile of sortedProfiles) {
    if (profile.organization_id !== orgId) continue;
    const uid = userNodeId(profile.id);
    upsertNode(g.nodes, {
      id: uid,
      kind: "user",
      label: profile.full_name?.trim() || `Team member ${profile.id.slice(0, 8)}`,
      metadata: {
        role: profile.role,
      },
      risk: {
        operationalCriticality: 0.35,
        exploitability: source.operationalProfile?.security
          ? mfaModifier(source.operationalProfile.security.mfa_coverage)
          : 0.55,
        complianceExposure: 0.25,
      },
    });
    pushEdge(g, {
      kind: "member_of",
      source: uid,
      target: orgNode,
      metadata: {},
    });
  }

  const sortedAssets = [...source.assets].sort((a, b) => a.id.localeCompare(b.id));
  for (const asset of sortedAssets) {
    const aid = assetNodeId(asset.id);
    const critLabel = (asset.criticality ?? "unknown").toLowerCase();
    const critScore =
      critLabel === "critical"
        ? criticalityToRisk("critical")
        : critLabel === "high"
          ? criticalityToRisk("critical")
          : critLabel === "medium"
            ? criticalityToRisk("supporting")
            : criticalityToRisk("supporting");

    upsertNode(g.nodes, {
      id: aid,
      kind: "asset",
      label: asset.asset_type,
      metadata: {
        criticality: asset.criticality ?? "",
        vendor: asset.vendor ?? "",
      },
      risk: critScore,
    });
    pushEdge(g, {
      kind: "owns",
      source: orgNode,
      target: aid,
      metadata: {},
    });
    if (asset.vendor && asset.vendor.trim().length > 0) {
      const vid = vendorNodeId(slugifyEntityLabel(asset.vendor));
      upsertNode(g.nodes, {
        id: vid,
        kind: "vendor",
        label: asset.vendor.trim(),
        metadata: { origin: "asset_vendor_field" },
        risk: {
          operationalCriticality: 0.55,
          blastRadius: 0.5,
          exploitability: 0.35,
        },
      });
      pushEdge(g, {
        kind: "managed_by",
        source: aid,
        target: vid,
        metadata: {},
      });
    }
  }

  const sortedControls = [...source.controls].sort((a, b) => a.id.localeCompare(b.id));
  for (const control of sortedControls) {
    const cid = controlNodeId(control.id);
    upsertNode(g.nodes, {
      id: cid,
      kind: "control",
      label: control.control_name,
      metadata: {
        implementation: control.implementation_status ?? "",
        evidence: control.evidence_status ?? "",
      },
      risk: {
        resilienceScore: 0.55,
        complianceExposure: 0.55,
        recoveryComplexity: 0.45,
      },
    });
    pushEdge(g, {
      kind: "protects",
      source: cid,
      target: orgNode,
      metadata: {},
    });
  }

  const sortedDeps = [...source.dependencies].sort((a, b) => a.id.localeCompare(b.id));
  for (const dep of sortedDeps) {
    const src = resolveGraphNodeId(dep.source_entity);
    const tgt = resolveGraphNodeId(dep.target_entity);
    upsertNode(g.nodes, {
      id: src,
      kind: "external_entity",
      label: dep.source_entity,
      metadata: { origin: "dependencies_table" },
      risk: { operationalCriticality: 0.4, blastRadius: 0.35 },
    });
    upsertNode(g.nodes, {
      id: tgt,
      kind: "external_entity",
      label: dep.target_entity,
      metadata: { origin: "dependencies_table" },
      risk: { operationalCriticality: 0.4, blastRadius: 0.35 },
    });
    pushEdge(g, {
      kind: normalizeEdgeKind(dep.dependency_type),
      source: src,
      target: tgt,
      metadata: { rowId: dep.id },
    });
  }

  const profiling = source.operationalProfile;
  if (profiling?.dependencies) {
    const tokens = tokenizeVendorList(profiling.dependencies.critical_vendors);
    const sortedTokens = [...tokens].sort((a, b) => a.localeCompare(b));
    for (const token of sortedTokens) {
      const vid = vendorNodeId(slugifyEntityLabel(token));
      upsertNode(g.nodes, {
        id: vid,
        kind: "vendor",
        label: token,
        metadata: { origin: "profiling_vendors" },
        risk: {
          operationalCriticality: 0.62,
          blastRadius:
            profiling.dependencies.vendor_concentration_risk === "high"
              ? 0.85
              : profiling.dependencies.vendor_concentration_risk === "moderate"
                ? 0.6
                : 0.35,
          exploitability: 0.35,
        },
      });
      pushEdge(g, {
        kind: "depends_on",
        source: orgNode,
        target: vid,
        metadata: { origin: "profiling_operational_dependencies" },
      });
    }
  }

  if (profiling?.assets) {
    const archetypes = profiling.assets;
    (Object.keys(ARCHETYPE_WORKFLOW_MAP) as ArchetypeKey[]).forEach((key) => {
      const crit = archetypes[key];
      if (!crit || crit === "none") return;
      const sysId = systemArchetypeNodeId(key);
      upsertNode(g.nodes, {
        id: sysId,
        kind: "system",
        label: key.replaceAll("_", " "),
        metadata: { archetype: key, criticality: crit },
        risk: criticalityToRisk(crit),
      });
      const wfKey = ARCHETYPE_WORKFLOW_MAP[key];
      const wfId = workflowNodeId(wfKey);
      upsertNode(g.nodes, {
        id: wfId,
        kind: "workflow",
        label: wfKey.replaceAll("-", " "),
        metadata: { archetype: key },
        risk: {
          operationalCriticality: crit === "critical" ? 0.9 : 0.65,
          blastRadius: crit === "critical" ? 0.75 : 0.45,
        },
      });
      pushEdge(g, {
        kind: "depends_on",
        source: wfId,
        target: sysId,
        metadata: { origin: "profiling_asset_archetypes" },
      });
      pushEdge(g, {
        kind: "supports",
        source: orgNode,
        target: wfId,
        metadata: { origin: "organizational_context" },
      });
    });
  }

  if (profiling?.security) {
    const privId = privilegedPostureNodeId("organization");
    upsertNode(g.nodes, {
      id: privId,
      kind: "privileged_access",
      label: "Privileged access posture",
      metadata: { model: profiling.security.privileged_access_model },
      risk: {
        exploitability:
          profiling.security.privileged_access_model === "shared_admin"
            ? 0.85
            : profiling.security.privileged_access_model === "pam_or_equivalent"
              ? 0.35
              : 0.55,
        operationalCriticality: 0.75,
        complianceExposure: 0.45,
      },
    });
    pushEdge(g, {
      kind: "impacts",
      source: privId,
      target: orgNode,
      metadata: {},
    });
    const identityArchetype = systemArchetypeNodeId("identity_email");
    if (g.nodes.has(identityArchetype)) {
      pushEdge(g, {
        kind: "accesses",
        source: privId,
        target: identityArchetype,
        metadata: {},
      });
    }
  }

  if (profiling?.compliance) {
    const sortedFrameworks = [...profiling.compliance.frameworks].sort((a, b) =>
      a.localeCompare(b),
    );
    for (const fw of sortedFrameworks) {
      const cid = complianceObligationNodeId(fw);
      upsertNode(g.nodes, {
        id: cid,
        kind: "compliance_obligation",
        label: fw,
        metadata: {
          pressure: profiling.compliance.compliance_pressure,
        },
        risk: {
          complianceExposure:
            profiling.compliance.compliance_pressure === "heavy"
              ? 0.9
              : profiling.compliance.compliance_pressure === "moderate"
                ? 0.65
                : 0.4,
        },
      });
      pushEdge(g, {
        kind: "impacts",
        source: cid,
        target: orgNode,
        metadata: {},
      });
    }
  }

  const nodes = [...g.nodes.values()].sort((a, b) => a.id.localeCompare(b.id));
  const edges = [...g.edges].sort((a, b) => {
    const s = `${a.source}|${a.kind}|${a.target}`.localeCompare(
      `${b.source}|${b.kind}|${b.target}`,
    );
    if (s !== 0) return s;
    return a.id.localeCompare(b.id);
  });

  edges.forEach((edge, index) => {
    edge.id = `edge:${String(index).padStart(4, "0")}`;
  });

  return {
    version: 1,
    organizationId: orgId,
    generatedAt: source.generatedAt,
    nodes,
    edges,
  };
}
