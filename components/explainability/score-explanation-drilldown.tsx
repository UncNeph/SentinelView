"use client";

import { buildScoreExplanationBlocks } from "@/services/explainability/build-simulation-explainability-surface";

import type { SimulationNarrative } from "@/types/narrative";
import type { SimulationRunResult } from "@/types/simulation";

type ScoreExplanationDrilldownProps = {
  run: SimulationRunResult;
  narrative: SimulationNarrative;
};

/**
 * Layered score disclosure — blast, strain, reach, executive readout.
 */
export function ScoreExplanationDrilldown({ run, narrative }: ScoreExplanationDrilldownProps) {
  const blocks = buildScoreExplanationBlocks(run, narrative);

  return (
    <div className="space-y-3">
      {blocks.map((b) => (
        <details
          key={b.id}
          className="group rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)]/80 px-4 py-3 transition-colors open:border-[var(--border-strong)]"
        >
          <summary className="cursor-pointer list-none text-left [&::-webkit-details-marker]:hidden">
            <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
              {b.title}
            </span>
            <p className="mt-1.5 text-sm font-medium text-[var(--foreground)]">{b.summary}</p>
            <span className="mt-2 inline-block text-xs text-[var(--accent)] group-open:hidden">
              Show detail
            </span>
            <span className="mt-2 hidden text-xs text-[var(--foreground-muted)] group-open:inline">
              Hide detail
            </span>
          </summary>
          <ul className="mt-3 space-y-2 border-t border-[var(--border)] pt-3 text-sm leading-relaxed text-[var(--foreground-muted)]">
            {b.detailLines
              .map((line) => line.trim())
              .filter(Boolean)
              .map((line) => (
                <li key={line} className="flex gap-2">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--foreground-subtle)]" />
                  <span>{line}</span>
                </li>
              ))}
          </ul>
        </details>
      ))}
    </div>
  );
}
