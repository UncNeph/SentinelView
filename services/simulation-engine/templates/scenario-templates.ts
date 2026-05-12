import type { ScenarioTemplate } from "@/services/simulation-engine/templates/template-contract";
import {
  SCENARIO_DEFINITION_MAP,
  SCENARIO_DEFINITIONS,
} from "@/services/simulation-engine/scenario-framework/scenario-definitions";

import type { ScenarioTemplateId } from "@/types/simulation";

export const SCENARIO_TEMPLATES: readonly ScenarioTemplate[] = SCENARIO_DEFINITIONS;

export const SCENARIO_TEMPLATE_MAP: Readonly<
  Record<ScenarioTemplateId, ScenarioTemplate>
> = SCENARIO_DEFINITION_MAP as Readonly<Record<ScenarioTemplateId, ScenarioTemplate>>;

export function getScenarioTemplate(id: ScenarioTemplateId): ScenarioTemplate | undefined {
  return SCENARIO_TEMPLATE_MAP[id];
}
