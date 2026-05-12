import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { ExecutiveWelcomePanel } from "@/components/dashboard/executive-welcome-panel";
import { AnalystOverviewExtension } from "@/components/experience/analyst-overview-extension";
import { OverviewPageIntro } from "@/components/experience/overview-page-intro";
import { EmptyState } from "@/components/layout/empty-state";
import { PageIntro } from "@/components/layout/page-intro";
import { ExecutiveSummaryPanel } from "@/components/narrative/executive-summary-panel";
import { SentinelMeridian } from "@/components/signature/sentinel-meridian";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getSessionContext } from "@/lib/auth/session-context";
import { analyzeOrganizationalRisk } from "@/services/risk-engine/analyze-organization";
import { composeExecutiveBriefing } from "@/services/reporting/executive-briefing";
import { buildOperationalRiskVizPayload } from "@/services/risk-viz/build-operational-viz-payload";
import { TrustCredibilityFootnote } from "@/components/trust-credibility/trust-credibility-footnote";
import { runAllScenarioSimulations } from "@/services/simulation-engine/run-simulation";

export const metadata: Metadata = {
  title: "Overview",
};

export default async function DashboardHomePage() {
  const ctx = await getSessionContext();

  if (!ctx.organization) {
    redirect("/onboarding");
  }

  const organizationName = ctx.organization.name ?? "";
  const analysis = await analyzeOrganizationalRisk(ctx.organization.id);

  if (!analysis) {
    return (
      <div className="sv-page-stack">
        <PageIntro eyebrow="Overview" title="Workspace home">
          <p>
            Complete your organizational model to unlock briefing narratives and
            scenario readouts grounded in the graph you maintain.
          </p>
        </PageIntro>
        <ExecutiveWelcomePanel organizationName={organizationName} />
        <EmptyState
          title="Modeling workspace pending"
          description="Briefing panels activate once your organizational graph is available. After organization data loads, open the risk workspace to confirm the model, or continue refining profiling and assets."
          action={
            <Link href="/dashboard/risk" className="sv-text-link">
              Open the risk graph
            </Link>
          }
        />
      </div>
    );
  }

  let bundle: Awaited<ReturnType<typeof runAllScenarioSimulations>>;
  try {
    bundle = await runAllScenarioSimulations(ctx.organization.id);
  } catch {
    redirect("/dashboard");
  }

  const briefing = composeExecutiveBriefing({
    organizationId: ctx.organization.id,
    organizationName: organizationName.trim(),
    analysis,
    simulations: bundle.results,
  });

  const meridianPayload = buildOperationalRiskVizPayload(analysis);
  const blastScores = bundle.results.map((r) => r.blastRadius.score).sort((a, b) => b - a);
  const topBlasts = blastScores.slice(0, 3);
  const scenarioBlastPeak =
    topBlasts.length > 0
      ? Math.round(topBlasts.reduce((a, b) => a + b, 0) / topBlasts.length)
      : null;

  return (
    <div className="sv-page-stack">
      <OverviewPageIntro />

      <ExecutiveWelcomePanel organizationName={organizationName} />

      <SentinelMeridian
        riskIndex={analysis.scores.organizationalRiskIndex}
        stages={meridianPayload.propagationStages}
        scenarioBlastPeak={scenarioBlastPeak}
      />

      <ExecutiveSummaryPanel
        briefing={briefing}
        riskIndex={analysis.scores.organizationalRiskIndex}
      />

      <AnalystOverviewExtension
        propagationStageCount={meridianPayload.propagationStages.length}
        scenarioRunCount={bundle.results.length}
        weightsVersion={analysis.scores.weightsVersion}
        graphNodeCount={analysis.graph.nodes.length}
        graphEdgeCount={analysis.graph.edges.length}
      />

      <section className="space-y-4 sm:space-y-5">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
            Deeper analysis
          </h2>
        </div>
        <Card className="overflow-hidden">
          <CardHeader className="bg-[var(--surface-muted)]/60">
            <CardTitle>Simulations &amp; reports</CardTitle>
            <CardDescription>
              Staged leadership walkthrough, scenario workspace, and board-ready export share the same
              deterministic narrative engine and graph slice.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3 pt-5 sm:pt-6">
            <Link
              href="/dashboard/present"
              className="inline-flex rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-2.5 text-sm font-medium text-[var(--foreground)] shadow-[var(--shadow-xs)] transition-[border-color,background-color,color,box-shadow] duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)] hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] active:bg-[var(--surface-muted)]"
            >
              Leadership walkthrough
            </Link>
            <Link
              href="/dashboard/simulations"
              className="inline-flex rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-2.5 text-sm font-medium text-[var(--foreground)] shadow-[var(--shadow-xs)] transition-[border-color,background-color,color,box-shadow] duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)] hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] active:bg-[var(--surface-muted)]"
            >
              View simulations
            </Link>
            <Link
              href="/dashboard/reports"
              className="inline-flex rounded-lg border border-transparent bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-[var(--accent-foreground)] shadow-[var(--shadow-xs)] transition-[background-color,box-shadow] duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)] hover:bg-[var(--accent-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] active:bg-[#172554]"
            >
              Reports &amp; export
            </Link>
          </CardContent>
        </Card>
      </section>

      <TrustCredibilityFootnote
        facts={{
          graphGeneratedAt: analysis.graph.generatedAt,
          nodeCount: analysis.graph.nodes.length,
          edgeCount: analysis.graph.edges.length,
        }}
        className="max-w-2xl text-xs leading-relaxed text-[var(--foreground-subtle)]"
      />
    </div>
  );
}
