import type { OperationalScenarioDefinition } from "@/types/scenario-framework";
import type { CompiledScenarioPlan } from "@/types/scenario-framework";

/** Structured operational scenario — same as `OperationalScenarioDefinition` */
export type ScenarioTemplate = OperationalScenarioDefinition;

export type ImpactProfileInput = CompiledScenarioPlan["impact"];
