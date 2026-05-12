import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { PreparedRiskIndexAtGlance } from "@/components/dashboard/prepared-risk-index-at-glance";
import { PreparednessExplainabilityPanel } from "@/components/explainability/preparedness-explainability-panel";
import { TrustAndCredibilityPanel } from "@/components/trust-credibility/trust-and-credibility-panel";
import { TrustCredibilityFootnote } from "@/components/trust-credibility/trust-credibility-footnote";
import { OrganizationOperationalIntelligenceCard } from "@/components/dashboard/organization-operational-intelligence-card";
import { OperationalLensCatalogProvider } from "@/components/operational-model/operational-lens-catalog";
import { PreparedRiskIndexBreakdown } from "@/components/dashboard/prepared-risk-index-breakdown";
import { RiskExposureSnapshot } from "@/components/dashboard/risk-exposure-snapshot";
import { RiskGraphPageIntro } from "@/components/experience/risk-graph-page-intro";
import { PresentationModeGate } from "@/components/presentation/presentation-mode-gate";
import { GraphRelationshipExecutiveSummary } from "@/components/risk-graph/graph-relationship-executive-summary";
import { GraphOperationalIntelligence } from "@/components/risk-graph/graph-operational-intelligence";
import { OperationalRiskVizShell } from "@/components/risk-viz/operational-risk-viz-shell";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getSessionContext } from "@/lib/auth/session-context";
import { analyzeOrganizationalRisk } from "@/services/risk-engine/analyze-organization";
import { composeOrganizationOperationalIntelligence } from "@/services/explainability/organization-intelligence";
import { buildGraphRelationshipInsights } from "@/services/risk-graph/graph-relationship-insights";
import { buildOperationalRiskVizPayload } from "@/services/risk-viz/build-operational-viz-payload";
import { buildScenarioVizSnapshots } from "@/services/risk-viz/scenario-viz-snapshots";
import { buildScenarioLensCatalog } from "@/services/operational-lens";
import { buildTrustGraphScoringFacts } from "@/services/trust-credibility";
import { runAllScenarioSimulations } from "@/services/simulation-engine/run-simulation";

import type { SimulationRunResult } from "@/types/simulation";

export const metadata: Metadata = {
  title: "Risk graph",
};

export default async function RiskGraphPage() {
  const ctx = await getSessionContext();

  if (!ctx.organization) {
    redirect("/onboarding");
  }

  const analysis = await analyzeOrganizationalRisk(ctx.organization.id);
  if (!analysis) {
    redirect("/dashboard");
  }

  const graphInsights = buildGraphRelationshipInsights(analysis);
  const vizPayload = buildOperationalRiskVizPayload(analysis);

  let scenarioSnapshots = buildScenarioVizSnapshots([]);
  let simulationResults: SimulationRunResult[] = [];
  try {
    const bundle = await runAllScenarioSimulations(ctx.organization.id);
    simulationResults = bundle.results;
    scenarioSnapshots = buildScenarioVizSnapshots(bundle.results);
  } catch {
    /* Simulations optional for static overview; visualization still renders structure. */
  }

  const organizationIntelligence = composeOrganizationOperationalIntelligence(
    analysis,
    simulationResults,
  );

  const scenarioLensCatalog = buildScenarioLensCatalog(simulationResults);

  const trustFacts = buildTrustGraphScoringFacts(
    analysis.graph,
    analysis.scores,
    analysis.propagation,
    { simulationRunCount: simulationResults.length },
  );

  return (
    <OperationalLensCatalogProvider catalog={scenarioLensCatalog}>
    <div className="sv-page-stack">
      <RiskGraphPageIntro />

      <div id="trust-transparency" className="max-w-3xl scroll-mt-8">
        <TrustAndCredibilityPanel facts={trustFacts} />
      </div>

      <TrustCredibilityFootnote
        facts={{
          graphGeneratedAt: trustFacts.graphGeneratedAt,
          nodeCount: trustFacts.nodeCount,
          edgeCount: trustFacts.edgeCount,
        }}
        className="mb-6 max-w-3xl text-xs leading-relaxed text-[var(--foreground-subtle)]"
      />

      <div className="grid gap-4 sm:gap-5 lg:grid-cols-3">
        <Card className="relative overflow-hidden border-[var(--border-strong)] shadow-[var(--shadow-md)] lg:flex lg:flex-col">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[var(--accent)]/[0.06] via-transparent to-transparent" />
          <CardHeader className="relative pb-2">
            <CardTitle>Prepared risk index</CardTitle>
            <CardDescription>
              Weighted operational resilience model — ten documented dimensions, deterministic inputs only.
            </CardDescription>
          </CardHeader>
          <CardContent className="relative flex flex-1 flex-col justify-end pt-2">
            <p className="text-5xl font-semibold tabular-nums tracking-tight text-[var(--foreground)] sm:text-[3.25rem]">
              {analysis.scores.organizationalRiskIndex}
              <span className="text-xl font-medium text-[var(--foreground-muted)] sm:text-2xl">
                {" "}
                / 100
              </span>
            </p>
            <p className="mt-4 text-xs leading-relaxed text-[var(--foreground-subtle)]">
              Weights v{analysis.scores.weightsVersion} · Generated{" "}
              {new Date(analysis.graph.generatedAt).toLocaleString()}
            </p>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Exposure snapshot</CardTitle>
            <CardDescription>
              Concentration and structural pressure before simulations run.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RiskExposureSnapshot exposure={analysis.exposure} />
          </CardContent>
        </Card>
      </div>

      <PresentationModeGate mode="executive">
        <div className="space-y-4">
          <PreparedRiskIndexAtGlance
            prepared={analysis.scores.preparedRiskIndex}
            organizationalRiskIndex={analysis.scores.organizationalRiskIndex}
          />
          <PreparednessExplainabilityPanel preparedness={organizationIntelligence.preparedness} />
        </div>
      </PresentationModeGate>
      <PresentationModeGate mode="analyst">
        <PreparedRiskIndexBreakdown prepared={analysis.scores.preparedRiskIndex} />
      </PresentationModeGate>

      <OrganizationOperationalIntelligenceCard intelligence={organizationIntelligence} />

      <PresentationModeGate mode="executive">
        <GraphRelationshipExecutiveSummary
          insights={graphInsights}
          nodeCount={analysis.graph.nodes.length}
          edgeCount={analysis.graph.edges.length}
        />
      </PresentationModeGate>
      <PresentationModeGate mode="analyst">
        <Card className="overflow-hidden shadow-[var(--shadow-md)]">
          <CardHeader className="border-b border-[var(--border)] bg-[var(--surface-muted)]/60">
            <CardTitle>Relationship intelligence</CardTitle>
            <CardDescription>
              {analysis.graph.edges.length} propagation-class relationships across{" "}
              {analysis.graph.nodes.length} modeled elements — clustered for operational
              scanning, not inventory drill-down.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-8">
            <GraphOperationalIntelligence insights={graphInsights} />
          </CardContent>
        </Card>
      </PresentationModeGate>

      <OperationalRiskVizShell payload={vizPayload} scenarios={scenarioSnapshots} />
    </div>
    </OperationalLensCatalogProvider>
  );
}
