import type { SimulationContext } from "@/services/simulation-engine/context";
import { expandNarrativeBlocks } from "@/services/scenario-authoring/explanation-templates";

import type { NarrativeBlock } from "@/types/scenario-framework";

import { labelsForIds, resolveNodeRole, resolveRoles } from "@/services/simulation-engine/scenario-framework/context-roles";

export function composeNarrative(
  blocks: readonly NarrativeBlock[],
  ctx: SimulationContext,
  seeds: readonly import("@/types/risk-graph").GraphNodeId[],
): string {
  const expanded = expandNarrativeBlocks(blocks);
  const walk = (bs: readonly NarrativeBlock[]): string => {
    const parts: string[] = [];
    for (const b of bs) {
      if (b.type === "text") {
        parts.push(b.value);
      } else if (b.type === "label_list") {
        const ids = resolveRoles(ctx, b.roles, seeds);
        const labels = labelsForIds(ctx, ids);
        const core = labels || b.emptyFallback || "";
        parts.push(`${b.prefix ?? ""}${core}${b.suffix ?? ""}`);
      } else if (b.type === "if_role_present") {
        const ids = resolveNodeRole(ctx, b.role, seeds);
        parts.push(
          ids.length > 0 ? walk(b.whenPresent) : walk(b.whenAbsent),
        );
      } else if (b.type === "template_ref") {
        parts.push(`[Template not expanded: ${b.templateId}]`);
      }
    }
    return parts.join("").replace(/\s+/g, " ").trim();
  };

  return walk(expanded);
}
