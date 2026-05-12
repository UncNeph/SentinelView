import type { SimulationContext } from "@/services/simulation-engine/context";

import type { GraphNodeId } from "@/types/risk-graph";
import type { NodeRoleRef } from "@/types/scenario-framework";

function sortUnique(ids: GraphNodeId[]): GraphNodeId[] {
  return [...new Set(ids)].sort((a, b) => a.localeCompare(b));
}

export function labelsForIds(
  ctx: SimulationContext,
  ids: readonly GraphNodeId[],
): string {
  const map = new Map(ctx.graph.nodes.map((n) => [n.id, n.label] as const));
  return ids
    .map((id) => map.get(id) ?? id)
    .filter(Boolean)
    .slice(0, 4)
    .join(", ");
}

export function resolveNodeRole(
  ctx: SimulationContext,
  role: NodeRoleRef,
  seeds: readonly GraphNodeId[],
): GraphNodeId[] {
  switch (role.role) {
    case "seeds":
      return [...seeds];
    case "identity_system":
      return ctx.derived.identitySystemId ? [ctx.derived.identitySystemId] : [];
    case "erp_system":
      return ctx.derived.erpSystemId ? [ctx.derived.erpSystemId] : [];
    case "finance_system":
      return ctx.derived.financeSystemId ? [ctx.derived.financeSystemId] : [];
    case "customer_facing_system":
      return ctx.derived.customerFacingSystemId ? [ctx.derived.customerFacingSystemId] : [];
    case "data_platform":
      return ctx.derived.dataPlatformId ? [ctx.derived.dataPlatformId] : [];
    case "organization":
      return ctx.derived.orgNodeId ? [ctx.derived.orgNodeId] : [];
    case "privileged_access":
      return ctx.derived.privilegedNode ? [ctx.derived.privilegedNode.id] : [];
    case "workflow_slice":
      return ctx.derived.workflowNodes.slice(0, role.count).map((w) => w.id);
    case "compliance_obligations_all":
      return ctx.graph.nodes.filter((n) => n.kind === "compliance_obligation").map((n) => n.id);
    case "vendor_top_blast": {
      return [...ctx.derived.vendorNodes]
        .sort((a, b) => (b.risk.blastRadius ?? 0) - (a.risk.blastRadius ?? 0) || a.id.localeCompare(b.id))
        .slice(0, role.count)
        .map((v) => v.id);
    }
    default:
      return [];
  }
}

export function resolveRoles(
  ctx: SimulationContext,
  roles: readonly NodeRoleRef[],
  seeds: readonly GraphNodeId[],
): GraphNodeId[] {
  const out: GraphNodeId[] = [];
  for (const r of roles) {
    out.push(...resolveNodeRole(ctx, r, seeds));
  }
  return sortUnique(out);
}

export function resolveAffected(
  ctx: SimulationContext,
  spec: import("@/types/scenario-framework").AffectedNodesSpec,
  seeds: readonly GraphNodeId[],
): GraphNodeId[] {
  if (spec.type === "seeds") {
    return [...seeds];
  }
  if (spec.type === "roles") {
    return resolveRoles(ctx, spec.roles, seeds);
  }
  if (spec.type === "union") {
    const merged: GraphNodeId[] = [];
    for (const p of spec.parts) {
      merged.push(...resolveAffected(ctx, p, seeds));
    }
    return sortUnique(merged);
  }
  if (spec.type === "identity_or_seeds") {
    const id = resolveNodeRole(ctx, { role: "identity_system" }, seeds);
    return id.length > 0 ? sortUnique([...id, ...seeds]) : [...seeds];
  }
  if (spec.type === "privileged_or_seeds") {
    const p = resolveNodeRole(ctx, { role: "privileged_access" }, seeds);
    return p.length > 0 ? [...p] : [...seeds];
  }
  return [];
}
