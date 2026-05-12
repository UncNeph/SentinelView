import type { SimulationContext } from "@/services/simulation-engine/context";

import type { GraphNodeId } from "@/types/risk-graph";
import type { OriginPointSpec } from "@/types/scenario-framework";

function sortUnique(ids: GraphNodeId[]): GraphNodeId[] {
  return [...new Set(ids)].sort((a, b) => a.localeCompare(b));
}

function pickUserSeeds(ctx: SimulationContext, max: number): GraphNodeId[] {
  const weak = ctx.derived.userNodes.filter((u) => (u.risk.exploitability ?? 0) >= 0.55);
  const pool = weak.length > 0 ? weak : ctx.derived.userNodes;
  return pool.slice(0, max).map((u) => u.id);
}

export function resolveOriginPoint(
  ctx: SimulationContext,
  spec: OriginPointSpec,
): { ids: GraphNodeId[]; explain: string } {
  switch (spec.kind) {
    case "user_seeds_weak_or_pool": {
      const ids = pickUserSeeds(ctx, spec.max);
      return {
        ids,
        explain: `Origin: workforce access (${ids.length} user anchor${ids.length === 1 ? "" : "s"}) — weak identity posture preferred when present.`,
      };
    }
    case "vendor_top_blast": {
      const ids = [...ctx.derived.vendorNodes]
        .sort((a, b) => (b.risk.blastRadius ?? 0) - (a.risk.blastRadius ?? 0) || a.id.localeCompare(b.id))
        .slice(0, spec.count)
        .map((v) => v.id);
      return {
        ids,
        explain: `Origin: top ${spec.count} vendor relationship${spec.count === 1 ? "" : "s"} by modeled blast attribute.`,
      };
    }
    case "identity_erp_org_non_empty": {
      const ids = [ctx.derived.identitySystemId, ctx.derived.erpSystemId, ctx.derived.orgNodeId].filter(
        Boolean,
      ) as GraphNodeId[];
      return {
        ids,
        explain: "Origin: identity, ERP, and organization anchors where modeled.",
      };
    }
    case "identity_erp_org_union_users": {
      const base = [ctx.derived.identitySystemId, ctx.derived.erpSystemId, ctx.derived.orgNodeId].filter(
        Boolean,
      ) as GraphNodeId[];
      const users = pickUserSeeds(ctx, 3);
      return {
        ids: sortUnique([...base, ...users]),
        explain: "Origin: backbone systems plus representative user endpoints.",
      };
    }
    case "privileged_identity_org_fallback_users": {
      const priv = ctx.derived.privilegedNode?.id;
      const identity = ctx.derived.identitySystemId;
      let ids = [priv, identity, ctx.derived.orgNodeId].filter(Boolean) as GraphNodeId[];
      if (ids.length === 0) {
        ids = ctx.derived.orgNodeId ? [ctx.derived.orgNodeId] : pickUserSeeds(ctx, 3);
      }
      return {
        ids,
        explain: "Origin: privileged access and identity anchors, falling back to org or user anchors.",
      };
    }
    case "org_and_data_platform": {
      const ids = [ctx.derived.orgNodeId, ctx.derived.dataPlatformId].filter(Boolean) as GraphNodeId[];
      return {
        ids,
        explain: "Origin: organization accountability node plus data platform archetype when modeled.",
      };
    }
    default:
      return { ids: [], explain: "Origin: unspecified." };
  }
}

export function resolveAllOrigins(
  ctx: SimulationContext,
  specs: readonly OriginPointSpec[],
): { seeds: GraphNodeId[]; explained: string[] } {
  const ids: GraphNodeId[] = [];
  const explained: string[] = [];
  for (const s of specs) {
    const r = resolveOriginPoint(ctx, s);
    ids.push(...r.ids);
    explained.push(r.explain);
  }
  return { seeds: sortUnique(ids), explained };
}
