"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useMemo } from "react";

import { cn } from "@/lib/utils/cn";
import { useOperationalModelOptional } from "@/components/operational-model/operational-model-context";
import { useSimulationPlayback } from "@/components/simulation/use-simulation-playback";
import { buildSimulationPlaybackTimeline } from "@/services/simulation-playback";
import { capNodeIdsForLens } from "@/services/operational-lens";

import type { SimulationRunResult } from "@/types/simulation";

const PHASE_LABEL: Record<string, string> = {
  origin: "Origin",
  expansion: "Expansion",
  strain_accumulation: "Strain",
  dependency_escalation: "Amplifiers",
  resilience_dampening: "Dampening",
  blast_radius: "Blast radius",
  leadership_coordination: "Coordination",
  recovery_stabilization: "Stabilization",
};

type SimulationPlaybackPanelProps = {
  run: SimulationRunResult;
  className?: string;
};

export function SimulationPlaybackPanel({ run, className }: SimulationPlaybackPanelProps) {
  const timeline = useMemo(() => buildSimulationPlaybackTimeline(run), [run]);
  const pb = useSimulationPlayback(timeline.frames.length, { autoAdvanceMs: 2800 });
  const frame = timeline.frames[pb.stepIndex] ?? timeline.frames[0];
  const om = useOperationalModelOptional();

  const chainIds = useMemo(() => {
    const s = new Set<string>();
    for (const step of run.escalation) {
      for (const id of step.affectedNodeIds) s.add(id);
    }
    return capNodeIdsForLens([...s]);
  }, [run.escalation]);

  useEffect(() => {
    if (!frame || !om?.setOperationalFocus) return;
    if (om.focus?.scenarioId !== run.scenarioId) return;
    om.setOperationalFocus({
      scenarioId: run.scenarioId,
      title: run.title,
      blastRadius: run.blastRadius.score,
      category: run.category,
      propagationNodeIds: capNodeIdsForLens(frame.highlightNodeIds),
      chainNodeIds: chainIds.length > 0 ? chainIds : om.focus.chainNodeIds,
      weaknessKeys: run.weaknesses.slice(0, 12).map((w) => w.key),
      contextLines: frame.transitions.slice(0, 2).filter(Boolean),
      operationalStrainIndex: run.operationalPropagation.operationalStrainIndex,
    });
  }, [
    om,
    frame,
    run.scenarioId,
    run.title,
    run.category,
    run.blastRadius.score,
    run.weaknesses,
    run.operationalPropagation.operationalStrainIndex,
    chainIds,
    pb.stepIndex,
  ]);

  if (timeline.frames.length === 0) {
    return null;
  }

  const strainPct = (frame.metrics.strainIndex / 5) * 100;
  const blastPct = frame.metrics.blastScore;

  return (
    <div
      className={cn(
        "rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-xs)] sm:p-5",
        className,
      )}
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
            Simulation playback
          </p>
          <h4 className="mt-1 text-sm font-semibold text-[var(--foreground)]">
            Step through operational stress — calmly
          </h4>
        </div>
        <p className="max-w-md text-[11px] leading-relaxed text-[var(--foreground-muted)] sm:text-right">
          Deterministic frames from your graph run — no live attack telemetry. Use the scrubber
          or gentle auto-advance.
        </p>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-[var(--foreground-muted)]">{timeline.executiveBrief}</p>

      <div
        className="mt-5 flex flex-wrap items-center gap-2"
        role="tablist"
        aria-label="Playback timeline"
      >
        {timeline.frames.map((f, i) => (
          <button
            key={f.stepIndex}
            type="button"
            role="tab"
            aria-selected={i === pb.stepIndex}
            onClick={() => pb.setStepIndex(i)}
            className={cn(
              "min-h-9 min-w-9 rounded-full border text-xs font-semibold tabular-nums transition-colors duration-200",
              i === pb.stepIndex
                ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                : "border-[var(--border)] bg-[var(--surface-muted)] text-[var(--foreground-muted)] hover:border-[var(--accent)]/40",
            )}
            title={`${PHASE_LABEL[f.phase] ?? f.phase}: ${f.title}`}
          >
            {i + 1}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          className="rounded-md border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-1.5 text-xs font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--muted)]"
          onClick={pb.goStart}
          disabled={pb.isFirst}
        >
          Start
        </button>
        <button
          type="button"
          className="rounded-md border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-1.5 text-xs font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--muted)]"
          onClick={pb.goPrev}
          disabled={pb.isFirst}
        >
          Previous
        </button>
        <button
          type="button"
          className="rounded-md border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-1.5 text-xs font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--muted)]"
          onClick={pb.goNext}
          disabled={pb.isLast}
        >
          Next
        </button>
        <button
          type="button"
          className="rounded-md border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-1.5 text-xs font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--muted)]"
          onClick={pb.goEnd}
          disabled={pb.isLast}
        >
          End
        </button>
        {pb.isPlaying ? (
          <button
            type="button"
            className="rounded-md border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--foreground)]"
            onClick={pb.pause}
          >
            Pause
          </button>
        ) : (
          <button
            type="button"
            className="rounded-md border border-[var(--accent)]/35 bg-[var(--accent)]/10 px-3 py-1.5 text-xs font-semibold text-[var(--accent)]"
            onClick={pb.play}
          >
            Play
          </button>
        )}
      </div>

      <div className="mt-6 grid gap-6 border-t border-[var(--border)] pt-6 lg:grid-cols-[1fr_220px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={pb.stepIndex}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.22, ease: [0.22, 0.4, 0, 1] }}
            aria-live="polite"
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--foreground-subtle)]">
              {PHASE_LABEL[frame.phase] ?? frame.phase}
            </p>
            <h5 className="mt-2 text-base font-semibold leading-snug text-[var(--foreground)]">{frame.title}</h5>
            <p className="mt-1 text-sm text-[var(--foreground-muted)]">{frame.subtitle}</p>
            <ul className="mt-4 space-y-2 text-sm leading-relaxed text-[var(--foreground-muted)]">
              {frame.transitions.map((line, li) => (
                <li key={`${pb.stepIndex}-${li}`} className="flex gap-2">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--foreground-subtle)]" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </AnimatePresence>

        <div className="space-y-5 text-xs">
          <div>
            <div className="flex justify-between text-[var(--foreground-muted)]">
              <span>Strain (frame)</span>
              <span className="tabular-nums font-semibold text-[var(--foreground)]">
                {frame.metrics.strainIndex.toFixed(2)} / 5
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--muted)]">
              <motion.div
                className="h-full rounded-full bg-[#78716c]"
                initial={false}
                animate={{ width: `${Math.min(100, strainPct)}%` }}
                transition={{ duration: 0.35, ease: "easeOut" }}
              />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-[var(--foreground-muted)]">
              <span>Blast (frame)</span>
              <span className="tabular-nums font-semibold text-[var(--foreground)]">
                {frame.metrics.blastScore} / 100
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--muted)]">
              <motion.div
                className="h-full rounded-full bg-[var(--accent)]"
                initial={false}
                animate={{ width: `${Math.min(100, blastPct)}%` }}
                transition={{ duration: 0.35, ease: "easeOut" }}
              />
            </div>
          </div>
          <div className="rounded-md bg-[var(--surface-muted)] px-3 py-2 text-[var(--foreground-muted)]">
            <span className="font-medium text-[var(--foreground)]">{frame.metrics.cumulativeNodeCount}</span>{" "}
            elements in frame scope
            {frame.metrics.dampeningObserved ? (
              <span className="mt-1 block text-emerald-700/90 dark:text-emerald-400/90">
                Modeled dampening observed in this run.
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
