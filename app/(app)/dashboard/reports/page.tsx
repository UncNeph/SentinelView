import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { ExecutiveReportExportCard } from "@/components/dashboard/reports/executive-report-export-card";
import { EmptyState } from "@/components/layout/empty-state";
import { PageIntro } from "@/components/layout/page-intro";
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
import { buildExecutiveMarkdownReport } from "@/services/reporting/report-markdown";
import { runAllScenarioSimulations } from "@/services/simulation-engine/run-simulation";

export const metadata: Metadata = {
  title: "Reports",
};

export default async function ReportsPage() {
  const ctx = await getSessionContext();

  if (!ctx.organization) {
    redirect("/onboarding");
  }

  const analysis = await analyzeOrganizationalRisk(ctx.organization.id);

  if (!analysis) {
    return (
      <div className="sv-page-stack">
        <PageIntro eyebrow="Governance" title="Executive reports">
          <p>
            Download a single Markdown document that mirrors the in-product executive
            narrative — deterministic summary, scenario stories, consolidated remediations, and
            weakness appendix.
          </p>
        </PageIntro>
        <EmptyState
          title="Graph not ready"
          description="Reports are generated from your organizational risk graph and latest simulations. Once your graph loads from organization data, you can export from this page."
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
    organizationName: ctx.organization.name?.trim() || "",
    analysis,
    simulations: bundle.results,
  });

  const previewDoc = buildExecutiveMarkdownReport({
    organizationId: ctx.organization.id,
    organizationName: ctx.organization.name?.trim() || "Organization",
    analysis,
    simulations: bundle.results,
  });

  const previewLines = previewDoc.markdown.split("\n").slice(0, 28).join("\n");
  const truncated = previewDoc.markdown.split("\n").length > 28;

  return (
    <div className="sv-page-stack">
      <PageIntro eyebrow="Governance" title="Executive reports">
        <p>
          One file: executive summary, methodology note, per-scenario narratives (what
          happened, why it matters, operational strain, priorities), consolidated
          remediation focus, and modeled weaknesses — calm and operational, not
          alarmist, and not a forecast of incidents or losses.
        </p>
      </PageIntro>

      <ExecutiveReportExportCard
        postureSummary={briefing.postureSummary}
        resilienceNote={briefing.resilienceNote}
        priorityThemes={briefing.priorityThemes}
        suggestedMoves={briefing.suggestedMoves}
        scenarioCount={bundle.results.length}
        organizationalRiskIndex={analysis.scores.organizationalRiskIndex}
        previewLines={previewLines}
        previewTruncated={truncated}
      />

      <Card className="overflow-hidden border-[var(--border-strong)] shadow-[var(--shadow-sm)]">
        <CardHeader className="border-b border-[var(--border)] bg-[var(--surface-muted)]/40">
          <CardTitle>Boardroom briefing</CardTitle>
          <CardDescription className="max-w-2xl">
            Leadership-oriented layout: posture, concentration, trajectory, disruption readout,
            stabilization priorities, recovery confidence, propagation table, journey summary, and
            remediation reporting — also available as a single Markdown download.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3 pt-6">
          <Link
            href="/dashboard/boardroom"
            className="inline-flex rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-2.5 text-sm font-medium text-[var(--foreground)] shadow-[var(--shadow-xs)] transition-[border-color,color] duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)] hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
          >
            Open boardroom workspace
          </Link>
          <a
            href="/api/reports/boardroom"
            className="inline-flex rounded-lg border border-transparent bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-[var(--accent-foreground)] shadow-[var(--shadow-xs)] transition-[background-color] duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)] hover:bg-[var(--accent-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
          >
            Download boardroom .md
          </a>
        </CardContent>
      </Card>

      <Card className="overflow-hidden border-[var(--border-strong)] shadow-[var(--shadow-sm)]">
        <CardHeader className="border-b border-[var(--border)] bg-[var(--surface-muted)]/40">
          <CardTitle>Governance &amp; traceability</CardTitle>
          <CardDescription className="max-w-2xl">
            Structured provenance for scores, propagation reasoning, observation lineage,
            remediation rationale, deterministic execution steps, and organizational memory
            references — regenerated on demand from the same engines as the product.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3 pt-6">
          <a
            href="/api/governance/review-package"
            className="inline-flex rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-2.5 text-sm font-medium text-[var(--foreground)] shadow-[var(--shadow-xs)] transition-[border-color,color] duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)] hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
          >
            Download JSON package
          </a>
          <a
            href="/api/governance/review-markdown"
            className="inline-flex rounded-lg border border-transparent bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-[var(--accent-foreground)] shadow-[var(--shadow-xs)] transition-[background-color] duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)] hover:bg-[var(--accent-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
          >
            Download review Markdown
          </a>
        </CardContent>
      </Card>
    </div>
  );
}
