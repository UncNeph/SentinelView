import { NextResponse } from "next/server";

import { getSessionContext } from "@/lib/auth/session-context";
import { enforceApiRateLimits } from "@/lib/rate-limit/http";
import { heavySimulationLimits } from "@/lib/rate-limit/rules";
import { buildResilienceComparableSnapshot } from "@/services/comparative-resilience/build-snapshot";
import { analyzeOrganizationalRisk } from "@/services/risk-engine/analyze-organization";
import { runAllScenarioSimulations } from "@/services/simulation-engine/run-simulation";

import type { ResilienceComparisonSubjectKind } from "@/types/comparative-resilience";

const KINDS = new Set<ResilienceComparisonSubjectKind>([
  "organization",
  "business_unit",
  "time_period",
  "model_revision",
  "simulation_run_set",
  "organizational_structure",
]);

function parseKind(value: string | null): ResilienceComparisonSubjectKind | null {
  if (!value) return null;
  return KINDS.has(value as ResilienceComparisonSubjectKind)
    ? (value as ResilienceComparisonSubjectKind)
    : null;
}

/**
 * Returns a portable `ResilienceComparableSnapshot` for the signed-in organization.
 * Persist client-side or server-side and POST to `/api/comparative-resilience/compare`.
 */
export async function GET(req: Request) {
  const ctx = await getSessionContext();
  if (!ctx.user || !ctx.organization) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const limited = enforceApiRateLimits(
    { userId: ctx.user.id, organizationId: ctx.organization.id },
    heavySimulationLimits,
  );
  if (limited) return limited;

  const url = new URL(req.url);
  const kind = parseKind(url.searchParams.get("subjectKind")) ?? "organization";
  const subjectId =
    url.searchParams.get("subjectId")?.trim() || ctx.organization.id;
  const subjectLabel =
    url.searchParams.get("subjectLabel")?.trim() || "Current capture";
  const capturedAt = new Date().toISOString();

  const analysis = await analyzeOrganizationalRisk(ctx.organization.id);
  if (!analysis) {
    return NextResponse.json({ error: "Organizational graph is not available yet." }, { status: 404 });
  }

  let bundle: Awaited<ReturnType<typeof runAllScenarioSimulations>>;
  try {
    bundle = await runAllScenarioSimulations(ctx.organization.id);
  } catch {
    return NextResponse.json({ error: "Simulations could not be run." }, { status: 500 });
  }

  const snapshot = buildResilienceComparableSnapshot({
    subject: {
      kind,
      id: subjectId,
      label: subjectLabel,
      capturedAt,
    },
    organizationId: ctx.organization.id,
    analysis,
    simulations: bundle.results,
  });

  return NextResponse.json(snapshot, { status: 200, headers: { "Cache-Control": "no-store" } });
}
