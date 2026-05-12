import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { TrustAndCredibilityPanel } from "@/components/trust-credibility/trust-and-credibility-panel";
import { TrustCredibilityFootnote } from "@/components/trust-credibility/trust-credibility-footnote";
import { AnalystSimulationMeta } from "@/components/experience/analyst-simulation-meta";
import { SimulationsPageIntro } from "@/components/experience/simulations-page-intro";
import { EmptyState } from "@/components/layout/empty-state";
import { OperationalLensCatalogProvider } from "@/components/operational-model/operational-lens-catalog";
import { PresentationModeGate } from "@/components/presentation/presentation-mode-gate";
import { SimulationStoryCard } from "@/components/narrative/simulation-story-card";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getSessionContext } from "@/lib/auth/session-context";
import { composeOrganizationOperationalIntelligence } from "@/services/explainability/organization-intelligence";
import { buildScenarioLensCatalog } from "@/services/operational-lens";
import { composeSimulationNarrative } from "@/services/reporting/simulation-narrative";
import { buildGraphRelationshipInsights } from "@/services/risk-graph/graph-relationship-insights";
import { buildTrustGraphScoringFacts } from "@/services/trust-credibility";
import { runAllScenarioSimulations } from "@/services/simulation-engine/run-simulation";

export const metadata: Metadata = {
  title: "Simulations",
};

export default async function SimulationsPage() {
  const ctx = await getSessionContext();

  if (!ctx.organization) {
    redirect("/onboarding");
  }

  let bundle: Awaited<ReturnType<typeof runAllScenarioSimulations>>;
  try {
    bundle = await runAllScenarioSimulations(ctx.organization.id);
  } catch {
    redirect("/dashboard");
  }

  const sortedResults = [...bundle.results].sort(
    (a, b) =>
      b.blastRadius.score - a.blastRadius.score || a.title.localeCompare(b.title),
  );

  const scenarioLensCatalog = buildScenarioLensCatalog(sortedResults);
  const categories = [...new Set(sortedResults.map((r) => r.category))];

  const analysis = bundle.context.analysis;
  const graphInsights = buildGraphRelationshipInsights(analysis);
  const orgIntel = composeOrganizationOperationalIntelligence(analysis, sortedResults);
  const graphExplainability = {
    dependencyPressureSummary: graphInsights.dependencyPressureSummary,
    insightBullets: graphInsights.insightBullets.slice(0, 5),
    relationshipMix: graphInsights.relationshipMix.slice(0, 6),
  };

  const trustFacts = buildTrustGraphScoringFacts(
    analysis.graph,
    analysis.scores,
    analysis.propagation,
    { simulationRunCount: sortedResults.length },
  );

  return (
    <OperationalLensCatalogProvider catalog={scenarioLensCatalog}>
    <div className="sv-page-stack">
      <SimulationsPageIntro />

      <AnalystSimulationMeta
        runCount={sortedResults.length}
        skippedCount={bundle.skipped.length}
        categories={categories}
      />

      {sortedResults.length > 0 ? (
        <div className="space-y-2 text-sm text-[var(--foreground-muted)]">
          <p>
            Prefer a paced, step-by-step briefing?{" "}
            <Link href="/dashboard/simulations/guided" className="sv-text-link font-medium">
              Open guided simulation experience
            </Link>
            .
          </p>
          <p>
            Demos and onboarding:{" "}
            <Link href="/dashboard/simulations/presets" className="sv-text-link font-medium">
              Scenario preset library
            </Link>{" "}
            — reusable packs mapped to the same engine templates.
          </p>
          <p>
            <Link href="#trust-transparency" className="sv-text-link font-medium">
              Trust & transparency
            </Link>{" "}
            — modeled scope, assumptions, and what scores do not claim.
          </p>
        </div>
      ) : null}

      <div id="trust-transparency" className="max-w-3xl scroll-mt-8">
        <TrustAndCredibilityPanel facts={trustFacts} />
      </div>

      {sortedResults.length === 0 ? (
        <p className="text-sm text-[var(--foreground-muted)]">
          <Link href="#trust-transparency" className="sv-text-link font-medium">
            Trust & transparency
          </Link>{" "}
          still applies — it describes how outputs relate to the modeled graph when scenarios have not yet run.
        </p>
      ) : null}

      {sortedResults.length === 0 ? (
        <EmptyState
          title="No simulations to display"
          description="Scenario results appear here after the engine can run against your current graph. If you recently changed profiling or dependencies, return once the model has refreshed."
        />
      ) : (
        <div className="grid gap-6 sm:gap-8">
          {sortedResults.map((run) => (
            <SimulationStoryCard
              key={run.scenarioId}
              narrative={composeSimulationNarrative(run)}
              run={run}
              observationBundle={orgIntel.observationEngine}
              graphExplainability={graphExplainability}
            />
          ))}
        </div>
      )}

      <TrustCredibilityFootnote
        facts={{
          graphGeneratedAt: trustFacts.graphGeneratedAt,
          nodeCount: trustFacts.nodeCount,
          edgeCount: trustFacts.edgeCount,
        }}
      />

      {bundle.skipped.length > 0 ? (
        <PresentationModeGate mode="analyst">
          <Card>
            <CardHeader>
              <CardTitle>Not applicable (yet)</CardTitle>
              <CardDescription>
                These templates need more context before they produce a credible chain.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-relaxed text-[var(--foreground-muted)]">
              {bundle.skipped.map((item) => (
                <div
                  key={item.scenarioId}
                  className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-3"
                >
                  <p className="font-medium text-[var(--foreground)]">{item.scenarioId}</p>
                  <p className="mt-1">{item.reason}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </PresentationModeGate>
      ) : null}
    </div>
    </OperationalLensCatalogProvider>
  );
}
