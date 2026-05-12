import { NextResponse } from "next/server";

import { getSessionContext } from "@/lib/auth/session-context";
import { enforceApiRateLimits } from "@/lib/rate-limit/http";
import { heavySimulationLimits } from "@/lib/rate-limit/rules";
import { analyzeOrganizationalRisk } from "@/services/risk-engine/analyze-organization";
import { buildExecutiveMarkdownReport } from "@/services/reporting/report-markdown";
import { runAllScenarioSimulations } from "@/services/simulation-engine/run-simulation";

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

  const bundle = await runAllScenarioSimulations(ctx.organization.id);
  const doc = buildExecutiveMarkdownReport({
    organizationId: ctx.organization.id,
    organizationName: ctx.organization.name?.trim() || "Organization",
    analysis,
    simulations: bundle.results,
  });

  const safeSlug = (ctx.organization.name ?? "organization")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
  const dateStamp = new Date().toISOString().slice(0, 10);
  const filename = `sentinelview-executive-${safeSlug || "org"}-${dateStamp}.md`;

  return new NextResponse(doc.markdown, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
