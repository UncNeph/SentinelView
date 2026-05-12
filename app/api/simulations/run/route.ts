import { NextResponse } from "next/server";
import { z } from "zod";

import { getSessionContext } from "@/lib/auth/session-context";
import { enforceApiRateLimits } from "@/lib/rate-limit/http";
import { heavySimulationLimits } from "@/lib/rate-limit/rules";
import { recordOrganizationMemoryCapture } from "@/services/organizational-memory/record-memory-capture";
import {
  runAllScenarioSimulations,
  runScenarioSimulation,
} from "@/services/simulation-engine/run-simulation";

import type { ApiErrorBody } from "@/types/api";
import { isScenarioTemplateId } from "@/types/simulation";

const bodySchema = z
  .object({
    scenarioId: z.string().optional(),
    runAll: z.boolean().optional(),
    /** When true with `runAll`, append an immutable organizational memory capture after the run. */
    recordMemory: z.boolean().optional(),
  })
  .refine(
    (v) =>
      (typeof v.scenarioId === "string" && v.scenarioId.trim().length > 0) ||
      v.runAll === true,
    {
      message: "Provide scenarioId or runAll: true",
    },
  );

export async function POST(
  request: Request,
): Promise<NextResponse<unknown | ApiErrorBody>> {
  const ctx = await getSessionContext();

  if (!ctx.configured) {
    return NextResponse.json(
      { error: "Supabase is not configured on the server.", code: "not_configured" },
      { status: 503 },
    );
  }

  if (!ctx.user) {
    return NextResponse.json(
      { error: "Unauthorized", code: "unauthorized" },
      { status: 401 },
    );
  }

  if (!ctx.organization) {
    return NextResponse.json(
      { error: "Organization not found for this session.", code: "missing_org" },
      { status: 404 },
    );
  }

  const limited = enforceApiRateLimits(
    { userId: ctx.user.id, organizationId: ctx.organization.id },
    heavySimulationLimits,
  );
  if (limited) return limited;

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body.", code: "bad_request" },
      { status: 400 },
    );
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid body", code: "bad_request" },
      { status: 400 },
    );
  }

  const { scenarioId, runAll, recordMemory } = parsed.data;

  if (runAll) {
    try {
      const bundle = await runAllScenarioSimulations(ctx.organization.id);
      let memoryCapture: { id: string; capturedAt: string } | null = null;
      if (recordMemory) {
        const cap = await recordOrganizationMemoryCapture({
          organizationId: ctx.organization.id,
          organizationName: ctx.organization.name?.trim() || "Organization",
          triggerKind: "post_simulation",
          label: `Simulation suite capture ${new Date().toISOString().slice(0, 10)}`,
          preloaded: {
            analysis: bundle.context.analysis,
            simulations: bundle.results,
          },
        });
        if (cap.ok) {
          memoryCapture = { id: cap.id, capturedAt: cap.capturedAt };
        }
      }
      return NextResponse.json({
        schemaVersion: "1",
        organizationId: ctx.organization.id,
        generatedAt: new Date().toISOString(),
        results: bundle.results,
        skipped: bundle.skipped,
        memoryCapture,
      });
    } catch {
      return NextResponse.json(
        { error: "Simulation bundle failed to load context.", code: "load_failed" },
        { status: 500 },
      );
    }
  }

  if (!scenarioId || !isScenarioTemplateId(scenarioId)) {
    return NextResponse.json(
      { error: "Unknown or missing scenarioId.", code: "bad_request" },
      { status: 400 },
    );
  }

  const outcome = await runScenarioSimulation(ctx.organization.id, scenarioId);
  if (!outcome) {
    return NextResponse.json(
      { error: "Unable to load organization context.", code: "load_failed" },
      { status: 404 },
    );
  }

  if (!outcome.ok) {
    return NextResponse.json(
      {
        error: outcome.reason,
        code: "not_applicable",
        scenarioId: outcome.scenarioId,
      },
      { status: 422 },
    );
  }

  return NextResponse.json({ schemaVersion: "1", result: outcome.result });
}
