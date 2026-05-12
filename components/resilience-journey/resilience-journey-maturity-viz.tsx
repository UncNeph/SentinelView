"use client";

import { cn } from "@/lib/utils/cn";

import type { ResilienceJourneyFramework } from "@/types/resilience-journey";

type ResilienceJourneyMaturityVizProps = {
  framework: ResilienceJourneyFramework;
};

export function ResilienceJourneyMaturityViz({ framework }: ResilienceJourneyMaturityVizProps) {
  const { progressionStages, activeStageIndex, operationalMaturityMap, overallJourneyAdvancePercent } =
    framework;

  const vizDims = operationalMaturityMap.slice(0, 6);

  return (
    <div className="space-y-10">
      <section className="space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
            Maturity progression
          </h2>
          <p className="text-xs text-[var(--foreground-muted)]">
            Modeled advance (rubrics):{" "}
            <span className="font-semibold tabular-nums text-[var(--foreground)]">
              {overallJourneyAdvancePercent}%
            </span>
          </p>
        </div>
        <p className="text-sm leading-relaxed text-[var(--foreground-muted)]">
          Five operational phases read left to right — not a vendor maturity level. Completion uses
          deterministic thresholds on Prepared Risk sub-scores, exposure, and memory cadence.
        </p>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-stretch lg:gap-2">
          {progressionStages.map((stage, idx) => {
            const active = idx === activeStageIndex;
            return (
              <div key={stage.id} className="flex min-w-0 flex-1 flex-col lg:flex-row lg:items-stretch">
                <div
                  className={cn(
                    "flex flex-1 flex-col rounded-[var(--radius-lg)] border p-4 shadow-[var(--shadow-xs)] transition-[border-color,box-shadow] duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)]",
                    active
                      ? "border-[var(--accent)] bg-[var(--surface)] ring-1 ring-[var(--accent)]/[0.12]"
                      : "border-[var(--border)] bg-[var(--surface-muted)]/40",
                  )}
                >
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--foreground-subtle)]">
                    Phase {idx + 1}
                  </p>
                  <h3 className="mt-2 text-sm font-semibold leading-snug text-[var(--foreground)]">
                    {stage.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--foreground-muted)]">
                    {stage.operationalIntent}
                  </p>
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--foreground-subtle)]">
                      <span>Exit progress</span>
                      <span className="tabular-nums text-[var(--foreground)]">{stage.completionPercent}%</span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[var(--surface-muted)]">
                      <div
                        className={cn(
                          "h-full rounded-full transition-[width] duration-500 ease-out",
                          active ? "bg-[var(--accent)]" : "bg-[var(--foreground-muted)]/50",
                        )}
                        style={{ width: `${stage.completionPercent}%` }}
                      />
                    </div>
                  </div>
                </div>
                {idx < progressionStages.length - 1 ? (
                  <div
                    className="hidden shrink-0 self-center px-1 text-[var(--foreground-subtle)] lg:flex"
                    aria-hidden
                  >
                    →
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
          Operational signal bars
        </h2>
        <p className="text-sm text-[var(--foreground-muted)]">
          Higher fill = higher modeled exposure for that signal (same semantics as the portfolio index).
        </p>
        <ul className="space-y-4">
          {vizDims.map((d) => (
            <li key={d.id}>
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                <span className="font-medium text-[var(--foreground)]">{d.label}</span>
                <span className="tabular-nums text-[var(--foreground-muted)]">
                  {d.exposureSignal}
                  <span className="ml-2 rounded border border-[var(--border)] px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-[var(--foreground-subtle)]">
                    {d.band}
                  </span>
                </span>
              </div>
              <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[var(--surface-muted)]">
                <div
                  className="h-full rounded-full bg-[var(--foreground)]/70"
                  style={{ width: `${Math.min(100, d.exposureSignal)}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
