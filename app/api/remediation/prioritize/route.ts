import { NextResponse } from "next/server";

import { getSessionContext } from "@/lib/auth/session-context";
import { analyzeOrganizationalRisk } from "@/services/risk-engine/analyze-organization";
import { buildRemediationPrioritizationBundle } from "@/services/remediation-prioritization/build-prioritization-bundle";
import { runAllScenarioSimulations } from "@/services/simulation-engine/run-simulation";

/** Deterministic remediation prioritization for the signed-in organization. */
export async function GET() {
  const ctx = await getSessionContext();
  if (!ctx.user || !ctx.organization) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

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

  const prioritization = buildRemediationPrioritizationBundle({
    organizationId: ctx.organization.id,
    analysis,
    simulationRuns: bundle.results,
  });

  return NextResponse.json(prioritization, {
    status: 200,
    headers: { "Cache-Control": "no-store" },
  });
}
