import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { GuidedSimulationExperience } from "@/components/guided-simulation/guided-simulation-experience";
import { EmptyState } from "@/components/layout/empty-state";
import { PageIntro } from "@/components/layout/page-intro";
import { OperationalLensCatalogProvider } from "@/components/operational-model/operational-lens-catalog";
import { getSessionContext } from "@/lib/auth/session-context";
import { composeSimulationNarrative } from "@/services/reporting/simulation-narrative";
import { buildScenarioLensCatalog } from "@/services/operational-lens";
import { runAllScenarioSimulations } from "@/services/simulation-engine/run-simulation";
import { isScenarioTemplateId } from "@/types/simulation";

export const metadata: Metadata = {
  title: "Guided simulations",
};

type GuidedSimulationsPageProps = {
  searchParams: Promise<{ scenario?: string }>;
};

export default async function GuidedSimulationsPage({ searchParams }: GuidedSimulationsPageProps) {
  const sp = await searchParams;
  const initialScenarioId =
    sp.scenario && isScenarioTemplateId(sp.scenario) ? sp.scenario : undefined;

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

  if (sortedResults.length === 0) {
    return (
      <div className="sv-page-stack">
        <PageIntro eyebrow="Simulations" title="Guided walkthrough">
          <p>
            A calm, step-by-step briefing on disruption propagation — escalation, strain, blast, and
            stabilization callouts — without dashboard density.
          </p>
        </PageIntro>
        <EmptyState
          title="No simulations to walk through"
          description="Run the suite from the simulations workspace once your graph is ready."
          action={
            <Link href="/dashboard/simulations" className="sv-text-link">
              Back to simulations
            </Link>
          }
        />
      </div>
    );
  }

  const sessions = sortedResults.map((run) => ({
    run,
    narrative: composeSimulationNarrative(run),
  }));

  const scenarioLensCatalog = buildScenarioLensCatalog(sortedResults);

  return (
    <OperationalLensCatalogProvider catalog={scenarioLensCatalog}>
      <div className="sv-page-stack">
        <PageIntro eyebrow="Simulations" title="Guided simulation experience">
          <p>
            Progressive reveal of operational strain and blast buildup — one beat at a time, with
            short &ldquo;why this matters&rdquo; overlays and intervention callouts. Built from the
            same deterministic narratives as the main workspace.
          </p>
        </PageIntro>

        <p className="text-sm text-[var(--foreground-muted)]">
          <Link href="/dashboard/simulations" className="sv-text-link font-medium">
            ← All simulations
          </Link>
        </p>

        <GuidedSimulationExperience sessions={sessions} initialScenarioId={initialScenarioId} />
      </div>
    </OperationalLensCatalogProvider>
  );
}
