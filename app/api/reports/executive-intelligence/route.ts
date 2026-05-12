import { NextResponse } from "next/server";

import { getSessionContext } from "@/lib/auth/session-context";
import { enforceApiRateLimits } from "@/lib/rate-limit/http";
import { heavySimulationLimits } from "@/lib/rate-limit/rules";
import { buildExecutiveIntelligenceBriefing } from "@/services/executive-intelligence/build-executive-intelligence-briefing";
import { analyzeOrganizationalRisk } from "@/services/risk-engine/analyze-organization";
import { runAllScenarioSimulations } from "@/services/simulation-engine/run-simulation";

/**
 * Structured executive intelligence briefing (JSON) — same deterministic engine as exports.
 */
export async function GET() {
  const ctx = await getSessionContext();

  if (!ctx.user || !ctx.organization) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const limited = enforceApiRateLimits(
    { userId: ctx.user.id, organizationId: ctx.organization.id },
    heavySimulationLimits,
  );
  if (limited) return limited;

  const analysis = await analyzeOrganizationalRisk(ctx.organization.id);
  if (!analysis) {
    return NextResponse.json(
      { error: "Organizational graph is not available yet." },
      { status: 404 },
    );
  }

  let bundle: Awaited<ReturnType<typeof runAllScenarioSimulations>>;
  try {
    bundle = await runAllScenarioSimulations(ctx.organization.id);
  } catch {
    return NextResponse.json({ error: "Simulations could not be run." }, { status: 500 });
  }

  const briefing = buildExecutiveIntelligenceBriefing({
    organizationId: ctx.organization.id,
    organizationName: ctx.organization.name?.trim() || "Organization",
    analysis,
    simulations: bundle.results,
  });

  return NextResponse.json(briefing, {
    status: 200,
    headers: { "Cache-Control": "no-store" },
  });
}
