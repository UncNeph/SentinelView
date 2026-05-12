import { SCENARIO_PRESET_PACKS } from "@/services/scenario-presets/scenario-preset-packs";
import { getScenarioTemplate } from "@/services/simulation-engine/templates/scenario-templates";

import type { ScenarioPresetPack, ScenarioPresetPackId } from "@/types/scenario-preset-pack";
import { isScenarioPresetPackId } from "@/types/scenario-preset-pack";
import type { ScenarioTemplateId } from "@/types/simulation";

export { SCENARIO_PRESET_PACKS } from "@/services/scenario-presets/scenario-preset-packs";

export const SCENARIO_PRESET_PACK_BY_ID: Readonly<Record<ScenarioPresetPackId, ScenarioPresetPack>> =
  SCENARIO_PRESET_PACKS.reduce(
    (acc, pack) => {
      acc[pack.id] = pack;
      return acc;
    },
    {} as Record<ScenarioPresetPackId, ScenarioPresetPack>,
  );

export function getScenarioPresetPackById(id: string): ScenarioPresetPack | undefined {
  return isScenarioPresetPackId(id) ? SCENARIO_PRESET_PACK_BY_ID[id] : undefined;
}

export function getScenarioPresetPacksForTemplate(
  templateId: ScenarioTemplateId,
): readonly ScenarioPresetPack[] {
  return SCENARIO_PRESET_PACKS.filter(
    (p) =>
      p.primaryScenarioTemplateId === templateId ||
      p.companionScenarioTemplateIds.includes(templateId),
  );
}

export function getPrimaryScenarioTitle(templateId: ScenarioTemplateId): string {
  return getScenarioTemplate(templateId)?.title ?? templateId;
}
