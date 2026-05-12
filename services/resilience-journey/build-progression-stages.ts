import "server-only";

import {
  invertStressToCompletion,
  MATURITY_STAGE_TEMPLATES,
} from "@/services/resilience-journey/constants";

import type { OrganizationalRiskAnalysis } from "@/services/risk-engine/analyze-organization";
import type { MaturityProgressionStage } from "@/types/resilience-journey";
import type { OrganizationMemoryEntryRow } from "@/types/organizational-memory";
import type { PreparedRiskSubcategoryId } from "@/types/prepared-risk-index";

function subRaw(
  analysis: OrganizationalRiskAnalysis,
  id: PreparedRiskSubcategoryId,
): number {
  const s = analysis.scores.preparedRiskIndex.subcategories.find((x) => x.id === id);
  return s?.rawScore ?? 0;
}

function avgRaw(
  analysis: OrganizationalRiskAnalysis,
  ids: readonly PreparedRiskSubcategoryId[],
): number {
  if (ids.length === 0) return 0;
  let t = 0;
  for (const id of ids) t += subRaw(analysis, id);
  return t / ids.length;
}

export function buildMaturityProgressionStages(
  analysis: OrganizationalRiskAnalysis,
  memoryEntriesRecentFirst: readonly OrganizationMemoryEntryRow[],
): { stages: MaturityProgressionStage[]; activeStageIndex: number } {
  const pri = analysis.scores.organizationalRiskIndex;
  const hasMemory = memoryEntriesRecentFirst.length >= 2;

  const stages: MaturityProgressionStage[] = MATURITY_STAGE_TEMPLATES.map((t) => {
    let completionPercent = 0;
    if (t.id === "orient") {
      completionPercent = analysis.graph.nodes.length > 0 ? 100 : 0;
    } else if (t.id === "constrain") {
      completionPercent = Math.round(
        (invertStressToCompletion(subRaw(analysis, "propagation_exposure")) * 0.7 +
          invertStressToCompletion(subRaw(analysis, "operational_redundancy")) * 0.3),
      );
    } else if (t.id === "consolidate") {
      completionPercent = Math.round(
        invertStressToCompletion(
          avgRaw(analysis, [
            "dependency_concentration",
            "vendor_reliance",
            "structural_chokepoints",
          ]),
        ),
      );
    } else if (t.id === "assure") {
      completionPercent = Math.round(
        (invertStressToCompletion(subRaw(analysis, "recovery_confidence")) * 0.55 +
          invertStressToCompletion(subRaw(analysis, "compliance_amplification")) * 0.45),
      );
    } else {
      const priPart = invertStressToCompletion(pri);
      const memoryPart = hasMemory ? 100 : 40;
      completionPercent = Math.round(priPart * 0.65 + memoryPart * 0.35);
    }

    return {
      id: t.id,
      title: t.title,
      operationalIntent: t.operationalIntent,
      completionPercent,
      linkedSubcategories: [...t.linkedSubcategories],
      exitCriteria: [...t.exitCriteria],
    };
  });

  let active = stages.length - 1;
  for (let i = 0; i < stages.length; i += 1) {
    if (stages[i]!.completionPercent < 92) {
      active = i;
      break;
    }
  }

  return { stages, activeStageIndex: active };
}
