import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { PresentationWalkthroughExperience } from "@/components/presentation/presentation-walkthrough-experience";
import { getSessionContext } from "@/lib/auth/session-context";
import { composeExecutiveBriefing } from "@/services/reporting/executive-briefing";
import { composeSimulationNarrative } from "@/services/reporting/simulation-narrative";
import { runAllScenarioSimulations } from "@/services/simulation-engine/run-simulation";

export const metadata: Metadata = {
  title: "Presentation walkthrough",
};

const CURATED_SCENARIO_LIMIT = 4;

export default async function PresentationWalkthroughPage() {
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

  const curatedSessions = sortedResults.slice(0, CURATED_SCENARIO_LIMIT).map((run) => ({
    run,
    narrative: composeSimulationNarrative(run),
  }));

  const briefing = composeExecutiveBriefing({
    organizationId: ctx.organization.id,
    organizationName: ctx.organization.name?.trim() ?? "",
    analysis: bundle.context.analysis,
    simulations: bundle.results,
  });

  return (
    <PresentationWalkthroughExperience
      organizationName={ctx.organization.name ?? ""}
      riskIndex={bundle.context.analysis.scores.organizationalRiskIndex}
      briefing={briefing}
      sessions={curatedSessions}
    />
  );
}
