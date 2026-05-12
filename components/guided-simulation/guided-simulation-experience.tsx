"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { GuidedSimulationWalkthrough } from "@/components/guided-simulation/guided-simulation-walkthrough";

import type { SimulationNarrative } from "@/types/narrative";
import type { ScenarioTemplateId, SimulationRunResult } from "@/types/simulation";

export type GuidedSimulationSession = {
  run: SimulationRunResult;
  narrative: SimulationNarrative;
};

type GuidedSimulationExperienceProps = {
  sessions: readonly GuidedSimulationSession[];
  /** When set and present in `sessions`, initial dropdown selection matches this template id */
  initialScenarioId?: ScenarioTemplateId;
};

function resolveScenarioIndex(
  sessions: readonly GuidedSimulationSession[],
  initialScenarioId: ScenarioTemplateId | undefined,
): number {
  if (!initialScenarioId) return 0;
  const i = sessions.findIndex((s) => s.run.scenarioId === initialScenarioId);
  return i >= 0 ? i : 0;
}

export function GuidedSimulationExperience({
  sessions,
  initialScenarioId,
}: GuidedSimulationExperienceProps) {
  const router = useRouter();
  const resolvedInitial = useMemo(
    () => resolveScenarioIndex(sessions, initialScenarioId),
    [sessions, initialScenarioId],
  );
  const [scenarioIndex, setScenarioIndex] = useState(resolvedInitial);

  useEffect(() => {
    setScenarioIndex(resolvedInitial);
  }, [resolvedInitial]);

  const session = sessions[scenarioIndex]!;

  return (
    <div className="space-y-8">
      <div className="mx-auto max-w-2xl">
        <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
          Scenario
        </label>
        <select
          value={scenarioIndex}
          onChange={(e) => setScenarioIndex(Number(e.target.value))}
          className="mt-2 w-full rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-3 text-sm font-medium text-[var(--foreground)] shadow-[var(--shadow-xs)] transition-[border-color] duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
        >
          {sessions.map((s, i) => (
            <option key={s.run.scenarioId} value={i}>
              {s.run.title}
            </option>
          ))}
        </select>
        <p className="mt-2 text-xs text-[var(--foreground-muted)]">
          {session.run.category} · blast {session.run.blastRadius.score}/100 · strain{" "}
          {session.run.operationalPropagation.operationalStrainIndex.toFixed(2)}/5
        </p>
      </div>

      <GuidedSimulationWalkthrough
        key={session.run.scenarioId}
        run={session.run}
        narrative={session.narrative}
        onExit={() => router.push("/dashboard/simulations")}
      />
    </div>
  );
}
