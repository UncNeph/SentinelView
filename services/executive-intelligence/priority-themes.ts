import type { SimulationRunResult } from "@/types/simulation";

/**
 * Highest-signal scenario lines for the overview column — ordered by blast, then title.
 */
export function buildExecutivePriorityThemes(
  simulations: readonly SimulationRunResult[],
): string[] {
  const sorted = [...simulations].sort(
    (a, b) => b.blastRadius.score - a.blastRadius.score || a.title.localeCompare(b.title),
  );
  const top = sorted.slice(0, 3);
  const themes = top.map((run) => {
    const avg =
      (run.impact.operations +
        run.impact.revenue +
        run.impact.compliance +
        run.impact.recovery) /
      4;
    const band = avg < 2.4 ? "noticeable" : avg < 3.4 ? "material" : "significant";
    return `${run.title} — ${band} modeled operational load if dependencies behave as simulated (blast radius ${run.blastRadius.score}/100).`;
  });
  if (themes.length === 0) {
    return [
      "Run applicable simulations to populate priority themes; outcomes remain deterministic once the graph is exercised.",
    ];
  }
  return themes;
}
