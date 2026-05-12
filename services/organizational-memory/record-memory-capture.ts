import "server-only";

import { randomUUID } from "crypto";

import { createServerSupabaseClient } from "@/lib/supabase/server";
import { buildOrganizationMemoryPayloadV1 } from "@/services/organizational-memory/build-memory-payload";
import { analyzeOrganizationalRisk } from "@/services/risk-engine/analyze-organization";
import { runAllScenarioSimulations } from "@/services/simulation-engine/run-simulation";

import type { Json } from "@/types/database";
import type { OrganizationMemoryTriggerKind } from "@/types/organizational-memory";
import type { OrganizationalRiskAnalysis } from "@/services/risk-engine/analyze-organization";
import type { SimulationRunResult } from "@/types/simulation";

export type RecordMemoryCaptureInput = {
  organizationId: string;
  organizationName: string;
  triggerKind: OrganizationMemoryTriggerKind;
  label?: string | null;
  /** When set, skips re-analysis and re-simulation (caller must supply fresh bundle). */
  preloaded?: {
    analysis: OrganizationalRiskAnalysis;
    simulations: readonly SimulationRunResult[];
  };
};

export type RecordMemoryCaptureResult =
  | { ok: true; id: string; capturedAt: string }
  | { ok: false; reason: string };

/**
 * Immutable append-only capture: analysis + simulations + profiling + observations + executive digest.
 */
export async function recordOrganizationMemoryCapture(
  input: RecordMemoryCaptureInput,
): Promise<RecordMemoryCaptureResult> {
  let analysis: OrganizationalRiskAnalysis | null = input.preloaded?.analysis ?? null;
  let simulations: readonly SimulationRunResult[] | null = input.preloaded?.simulations ?? null;

  if (!analysis || !simulations) {
    analysis = await analyzeOrganizationalRisk(input.organizationId);
    if (!analysis) {
      return { ok: false, reason: "Organizational graph is not available." };
    }
    try {
      const bundle = await runAllScenarioSimulations(input.organizationId);
      simulations = bundle.results;
    } catch {
      return { ok: false, reason: "Simulations could not be executed." };
    }
  }

  const supabase = await createServerSupabaseClient();
  const { data: profileRow } = await supabase
    .from("organization_operational_profiles")
    .select("*")
    .eq("organization_id", input.organizationId)
    .maybeSingle();

  const operationalProfile = (profileRow ?? null) as unknown as Json | null;

  const id = randomUUID();
  const capturedAt = new Date().toISOString();

  const payload = buildOrganizationMemoryPayloadV1({
    memoryEntryId: id,
    organizationId: input.organizationId,
    organizationName: input.organizationName,
    triggerKind: input.triggerKind,
    label: input.label ?? null,
    capturedAt,
    analysis,
    simulations,
    operationalProfile,
  });

  const { error } = await supabase.from("organization_memory_entries").insert({
    id,
    organization_id: input.organizationId,
    captured_at: capturedAt,
    trigger_kind: input.triggerKind,
    label: input.label ?? null,
    schema_version: "1",
    payload: payload as unknown as Json,
  });

  if (error) {
    return { ok: false, reason: error.message };
  }

  return { ok: true, id, capturedAt };
}
