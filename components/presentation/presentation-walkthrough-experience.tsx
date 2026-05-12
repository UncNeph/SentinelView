"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useMemo, useState } from "react";

import { PageIntro } from "@/components/layout/page-intro";
import { usePresentationMode } from "@/components/presentation/presentation-mode-context";
import { PresentationPropagationStage } from "@/components/presentation/presentation-propagation-stage";

import type { GuidedSimulationSession } from "@/components/guided-simulation/guided-simulation-experience";
import type { ExecutiveBriefing } from "@/types/narrative";

export type PresentationWalkthroughExperienceProps = {
  organizationName: string;
  riskIndex: number;
  briefing: ExecutiveBriefing;
  sessions: readonly GuidedSimulationSession[];
};

const STEP_COUNT = 5;

function trim(s: string, n: number): string {
  const t = s.replace(/\s+/g, " ").trim();
  if (t.length <= n) return t;
  return `${t.slice(0, n - 1).trim()}…`;
}

/**
 * Staged leadership walkthrough — curated simulations, executive briefing, fullscreen propagation option.
 */
export function PresentationWalkthroughExperience({
  organizationName,
  riskIndex,
  briefing,
  sessions,
}: PresentationWalkthroughExperienceProps) {
  const { setMode } = usePresentationMode();
  const [step, setStep] = useState(0);
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const session = sessions[scenarioIndex] ?? sessions[0];

  const themes = useMemo(() => briefing.priorityThemes.slice(0, 4), [briefing.priorityThemes]);

  const first = step === 0;
  const last = step === STEP_COUNT - 1;

  return (
    <div className="sv-page-stack">
      <PageIntro eyebrow="Presentation" title="Leadership walkthrough">
        <p>
          A paced tour of posture, priorities, and curated scenarios — same engine as the rest of
          SentinelView, composed for the room.
        </p>
      </PageIntro>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--foreground-subtle)]">
          Step {step + 1} of {STEP_COUNT}
        </p>
        <button
          type="button"
          onClick={() => setMode("executive")}
          className="rounded-lg border border-transparent px-3 py-1.5 text-xs font-medium text-[var(--foreground-muted)] transition-colors hover:text-[var(--foreground)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
        >
          Exit presentation mode
        </button>
      </div>

      <div className="relative min-h-[22rem]">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.22, 0.4, 0, 1] }}
            className="space-y-6"
          >
            {step === 0 ? (
              <section className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-xs)] sm:p-8">
                <h2 className="text-xl font-semibold tracking-tight text-[var(--foreground)] sm:text-2xl">
                  {organizationName.trim() || "Your organization"}
                </h2>
                <p className="mt-4 text-[0.9375rem] leading-relaxed text-[var(--foreground-muted)]">
                  SentinelView reads operational resilience from the relationship model you maintain
                  here — concentration, recovery posture, and scenario stress on the same graph.
                </p>
                <p className="mt-4 text-sm tabular-nums text-[var(--foreground)]">
                  Portfolio index (this snapshot):{" "}
                  <span className="font-semibold">{riskIndex}</span>
                  <span className="text-[var(--foreground-muted)]"> / 100</span>
                </p>
              </section>
            ) : null}

            {step === 1 ? (
              <section className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-xs)] sm:p-8">
                <h3 className="text-lg font-semibold text-[var(--foreground)]">Executive read</h3>
                <p className="mt-4 text-[0.9375rem] leading-relaxed text-[var(--foreground)]">
                  {briefing.postureSummary}
                </p>
                <h4 className="mt-8 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
                  Priority themes
                </h4>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[var(--foreground-muted)]">
                  {themes.map((t) => (
                    <li key={t} className="flex gap-2">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--foreground-subtle)]" />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
                <h4 className="mt-8 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
                  Resilience posture
                </h4>
                <p className="mt-3 text-sm leading-relaxed text-[var(--foreground-muted)]">
                  {trim(briefing.resilienceNote, 420)}
                </p>
              </section>
            ) : null}

            {step === 2 ? (
              <section className="space-y-4">
                <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-xs)] sm:p-8">
                  <h3 className="text-lg font-semibold text-[var(--foreground)]">Curated scenarios</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--foreground-muted)]">
                    Highest blast-radius outcomes from the current suite — select one for propagation
                    playback on the next step.
                  </p>
                </div>
                {sessions.length === 0 ? (
                  <p className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-muted)]/50 px-4 py-6 text-sm text-[var(--foreground-muted)]">
                    No applicable scenario runs on this graph yet. Complete modeling, then return —
                    or switch to executive altitude to refine inputs.
                  </p>
                ) : null}
                <div className="grid gap-3 sm:grid-cols-2">
                  {sessions.map((s, i) => (
                    <button
                      key={s.run.scenarioId}
                      type="button"
                      onClick={() => setScenarioIndex(i)}
                      className={`rounded-[var(--radius-card)] border px-4 py-4 text-left text-sm transition-[border-color,box-shadow] duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] ${
                        i === scenarioIndex
                          ? "border-[var(--accent)] bg-[var(--surface)] shadow-[var(--shadow-sm)] ring-1 ring-[var(--accent)]/[0.12]"
                          : "border-[var(--border)] bg-[var(--surface-muted)]/50 hover:border-[var(--border-strong)]"
                      }`}
                    >
                      <p className="font-semibold text-[var(--foreground)]">{s.run.title}</p>
                      <p className="mt-1 text-xs text-[var(--foreground-muted)]">
                        Blast {s.run.blastRadius.score}/100 · strain{" "}
                        {s.run.operationalPropagation.operationalStrainIndex.toFixed(2)}/5
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-[var(--foreground-muted)]">
                        {trim(s.narrative.headline, 140)}
                      </p>
                    </button>
                  ))}
                </div>
              </section>
            ) : null}

            {step === 3 && sessions.length === 0 ? (
              <section className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface-muted)]/50 p-6 text-sm text-[var(--foreground-muted)]">
                No scenario runs are available yet — finish graph applicability, then revisit this step
                for fullscreen propagation playback.
              </section>
            ) : null}

            {step === 3 && session && sessions.length > 0 ? (
              <section className="space-y-6">
                <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-xs)] sm:p-6">
                  <h3 className="text-lg font-semibold text-[var(--foreground)]">{session.run.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--foreground-muted)]">
                    {trim(session.narrative.whyItMatters, 320)}
                  </p>
                </div>
                <PresentationPropagationStage run={session.run} />
              </section>
            ) : null}

            {step === 4 ? (
              <section className="space-y-6">
                <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-xs)] sm:p-8">
                  <h3 className="text-lg font-semibold text-[var(--foreground)]">Guided step-by-step</h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--foreground-muted)]">
                    For a slower, narrative-led briefing on the selected scenario — escalation,
                    strain, blast, and stabilization callouts — open the guided experience.
                  </p>
                  {session ? (
                    <p className="mt-4">
                      <Link
                        href={`/dashboard/simulations/guided?scenario=${session.run.scenarioId}`}
                        className="sv-text-link text-sm font-medium"
                      >
                        Open guided briefing →
                      </Link>
                    </p>
                  ) : null}
                </div>
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
                    Suggested next moves
                  </h4>
                  <ul className="mt-3 space-y-2 text-sm text-[var(--foreground-muted)]">
                    {briefing.suggestedMoves.slice(0, 4).map((m) => (
                      <li key={m} className="flex gap-2">
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--foreground-subtle)]" />
                        <span>{m}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            ) : null}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-[var(--border)] pt-6 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={first}
          className="rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-2.5 text-sm font-medium text-[var(--foreground)] transition-opacity disabled:cursor-not-allowed disabled:opacity-35"
        >
          Back
        </button>
        <button
          type="button"
          onClick={() => setStep((s) => Math.min(STEP_COUNT - 1, s + 1))}
          disabled={last}
          className="rounded-lg border border-transparent bg-[var(--foreground)] px-5 py-2.5 text-sm font-medium text-[var(--surface)] transition-opacity disabled:cursor-not-allowed disabled:opacity-35"
        >
          Continue
        </button>
      </div>
    </div>
  );
}
