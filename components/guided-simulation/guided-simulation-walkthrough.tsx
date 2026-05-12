"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useMemo, useState } from "react";

import { cn } from "@/lib/utils/cn";

import type { SimulationNarrative } from "@/types/narrative";
import type { SimulationRunResult } from "@/types/simulation";

export type GuidedSimulationStep = {
  id: string;
  phase: string;
  title: string;
  whyMattersLine: string;
  paragraphs: readonly string[];
  /** Optional secondary lines (e.g. bullets) */
  bullets?: readonly string[];
  /** When set, show a restrained strain/blast readout */
  metrics?: { strain?: number; blast?: number; depth?: number };
};

const MAX_ESCALATION_BEATS = 5;
const MAX_PROP_LINES = 4;
const MAX_BLAST_MICRO_STEPS = 4;
const MAX_REMEDIATIONS = 4;

function splitSentences(text: string, max: number): string[] {
  const parts = text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 12);
  return parts.slice(0, max);
}

function buildGuidedSteps(run: SimulationRunResult, narrative: SimulationNarrative): GuidedSimulationStep[] {
  const steps: GuidedSimulationStep[] = [];

  steps.push({
    id: "intro",
    phase: "Orientation",
    title: run.title,
    whyMattersLine:
      "Sets the operational stakes in plain language before any mechanics — pacing for leadership review.",
    paragraphs: [narrative.headline, narrative.whyItMatters],
    metrics: { blast: run.blastRadius.score, strain: run.operationalPropagation.operationalStrainIndex },
  });

  steps.push({
    id: "context",
    phase: "Applicability",
    title: "When this scenario applies",
    whyMattersLine:
      "Grounds the walkthrough in the same applicability gate the engine used — no hidden triggers.",
    paragraphs: [run.applicabilityNarrative],
  });

  const esc = [...run.escalation].sort((a, b) => a.order - b.order);
  const escShown = esc.slice(0, MAX_ESCALATION_BEATS);
  for (const e of escShown) {
    steps.push({
      id: `escalation-${e.order}`,
      phase: `Escalation ${e.order}`,
      title: e.title,
      whyMattersLine:
        "Each beat widens modeled operational scope — attention follows the chain, not every node at once.",
      paragraphs: [e.narrative],
      bullets:
        e.affectedNodeIds.length > 0
          ? [`Elements in this beat: ${e.affectedNodeIds.length} modeled nodes`]
          : undefined,
    });
  }
  if (esc.length > escShown.length) {
    steps.push({
      id: "escalation-rest",
      phase: "Escalation",
      title: "Further modeled beats",
      whyMattersLine:
        "Remaining escalation stages stay available in the full simulation card — the walkthrough keeps executive pacing.",
      paragraphs: [
        `${esc.length - escShown.length} additional escalation stage(s) are summarized in the detailed simulation view.`,
      ],
    });
  }

  const wh = narrative.whatHappened;
  if (wh.length > 0) {
    steps.push({
      id: "narrative-chain",
      phase: "Story",
      title: "What the model assumed happened",
      whyMattersLine:
        "Narrative sequencing mirrors deterministic template beats — composed, not generative.",
      paragraphs: wh.slice(0, 4),
      bullets: wh.length > 4 ? [`+ ${wh.length - 4} further beat(s) in the full story panel`] : undefined,
    });
  }

  const prop = run.operationalPropagation.explanation;
  steps.push({
    id: "propagation-origin",
    phase: "Propagation",
    title: "Where strain started",
    whyMattersLine:
      "Propagation is dependency stress in this product — not threat actor pathing.",
    paragraphs: [prop.origin.summary],
  });

  const widen = prop.whyPropagationWidened.slice(0, MAX_PROP_LINES);
  if (widen.length > 0) {
    steps.push({
      id: "propagation-why",
      phase: "Propagation",
      title: "Why reach extended",
      whyMattersLine:
        "Explains widening in operational terms you can challenge against the graph when you deepen the read.",
      paragraphs: [],
      bullets: widen,
    });
  }

  steps.push({
    id: "strain",
    phase: "Operational strain",
    title: "How strain shows up",
    whyMattersLine:
      "Strain is a bounded 0–5 index across affected nodes — a pace-friendly rollup before blast detail.",
    paragraphs:
      narrative.whatBreaks.length > 0
        ? narrative.whatBreaks.slice(0, 3)
        : [
            "No separate strain lines were composed for this run — open the full simulation card for cascade text.",
          ],
    metrics: {
      strain: run.operationalPropagation.operationalStrainIndex,
      depth: run.operationalPropagation.maxDepth,
    },
  });

  const blastParts = splitSentences(prop.finalBlastRationale, MAX_BLAST_MICRO_STEPS);
  blastParts.forEach((p, i) => {
    steps.push({
      id: `blast-${i}`,
      phase: "Blast readout",
      title: i === 0 ? "How blast radius accumulates" : "Blast readout (continued)",
      whyMattersLine:
        "Blast is an executive rollup of modeled footprint — revealed in short beats to avoid dashboard overload.",
      paragraphs: [p],
      metrics: i === blastParts.length - 1 ? { blast: run.blastRadius.score } : undefined,
    });
  });

  const remediations = run.remediations.slice(0, MAX_REMEDIATIONS);
  remediations.forEach((r, i) => {
    steps.push({
      id: `remediation-${r.rank}`,
      phase: "Intervention",
      title: `Stabilization option ${i + 1}: ${r.title}`,
      whyMattersLine:
        "Interventions are ranked from the same deterministic template engine — callouts stay concrete and reviewable.",
      paragraphs: [r.rationale],
      bullets: [`Category: ${r.category} · modeled priority score ${r.priorityScore}`],
    });
  });

  return steps;
}

type GuidedSimulationWalkthroughProps = {
  run: SimulationRunResult;
  narrative: SimulationNarrative;
  onExit?: () => void;
};

export function GuidedSimulationWalkthrough({ run, narrative, onExit }: GuidedSimulationWalkthroughProps) {
  const steps = useMemo(() => buildGuidedSteps(run, narrative), [run, narrative]);
  const [index, setIndex] = useState(0);
  const step = steps[index]!;
  const last = index === steps.length - 1;
  const first = index === 0;

  const next = useCallback(() => {
    setIndex((i) => Math.min(i + 1, steps.length - 1));
  }, [steps.length]);

  const prev = useCallback(() => {
    setIndex((i) => Math.max(i - 1, 0));
  }, []);

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-8 flex items-center justify-between gap-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--foreground-subtle)]">
          Guided walkthrough · step {index + 1} of {steps.length}
        </p>
        <div className="flex gap-1" aria-hidden>
          {steps.map((s, i) => (
            <span
              key={s.id}
              className={cn(
                "h-1.5 w-1.5 rounded-full transition-colors duration-300",
                i === index ? "bg-[var(--accent)]" : "bg-[var(--foreground-subtle)]/35",
              )}
            />
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.35, ease: [0.22, 0.4, 0, 1] }}
          className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-md)]"
        >
          <div className="border-b border-[var(--border)] bg-[var(--surface-muted)]/50 px-6 py-4 sm:px-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
              {step.phase}
            </p>
            <h2 className="mt-2 text-xl font-semibold leading-snug tracking-tight text-[var(--foreground)] sm:text-2xl">
              {step.title}
            </h2>
          </div>

          <div className="border-b border-[var(--accent)]/15 bg-[var(--accent)]/[0.06] px-6 py-4 sm:px-8">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--foreground-subtle)]">
              Why this matters
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[var(--foreground-muted)]">{step.whyMattersLine}</p>
          </div>

          <div className="space-y-5 px-6 py-8 sm:px-8">
            {step.metrics ? (
              <div className="flex flex-wrap gap-4 text-sm">
                {step.metrics.blast !== undefined ? (
                  <div className="rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[var(--surface-muted)]/50 px-4 py-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
                      Blast radius
                    </p>
                    <p className="mt-1 text-2xl font-semibold tabular-nums text-[var(--foreground)]">
                      {step.metrics.blast}
                      <span className="text-sm font-medium text-[var(--foreground-muted)]">/100</span>
                    </p>
                  </div>
                ) : null}
                {step.metrics.strain !== undefined ? (
                  <div className="rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[var(--surface-muted)]/50 px-4 py-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
                      Strain index
                    </p>
                    <p className="mt-1 text-2xl font-semibold tabular-nums text-[var(--foreground)]">
                      {step.metrics.strain.toFixed(2)}
                      <span className="text-sm font-medium text-[var(--foreground-muted)]">/5</span>
                    </p>
                  </div>
                ) : null}
                {step.metrics.depth !== undefined ? (
                  <div className="rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[var(--surface-muted)]/50 px-4 py-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
                      Max depth
                    </p>
                    <p className="mt-1 text-2xl font-semibold tabular-nums text-[var(--foreground)]">
                      {step.metrics.depth}
                    </p>
                  </div>
                ) : null}
              </div>
            ) : null}

            <div className="space-y-4 text-[0.9375rem] leading-relaxed text-[var(--foreground-muted)]">
              {step.paragraphs.map((p, pi) => (
                <p key={`${step.id}-p-${pi}`} className="text-[var(--foreground)]">
                  {p}
                </p>
              ))}
            </div>

            {step.bullets && step.bullets.length > 0 ? (
              <ul className="space-y-2 border-t border-[var(--border)] pt-5 text-sm text-[var(--foreground-muted)]">
                {step.bullets.map((b, bi) => (
                  <li key={`${step.id}-b-${bi}`} className="flex gap-3">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--foreground-subtle)]" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            ) : null}

            {step.id.startsWith("remediation-") ? (
              <div className="rounded-[var(--radius-card)] border-l-[3px] border-l-emerald-600/55 bg-emerald-500/[0.04] px-4 py-3 text-sm text-[var(--foreground-muted)]">
                <p className="font-medium text-[var(--foreground)]">Resilience intervention callout</p>
                <p className="mt-1">
                  Stabilization themes tie back to the modeled chain — use the full simulation card for
                  implementation sequencing with your teams.
                </p>
              </div>
            ) : null}
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-[var(--border)] bg-[var(--surface-muted)]/30 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <div className="flex gap-2">
              {onExit ? (
                <button
                  type="button"
                  onClick={onExit}
                  className="rounded-lg border border-transparent px-4 py-2.5 text-sm font-medium text-[var(--foreground-muted)] transition-colors hover:text-[var(--foreground)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
                >
                  Close
                </button>
              ) : null}
            </div>
            <div className="flex gap-2 sm:justify-end">
              <button
                type="button"
                onClick={prev}
                disabled={first}
                className={cn(
                  "rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-2.5 text-sm font-medium transition-[opacity,border-color] duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]",
                  first ? "cursor-not-allowed opacity-40" : "hover:border-[var(--accent)]",
                )}
              >
                Back
              </button>
              <button
                type="button"
                onClick={next}
                disabled={last}
                className={cn(
                  "rounded-lg border border-transparent bg-[var(--foreground)] px-5 py-2.5 text-sm font-medium text-[var(--surface)] transition-opacity duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]",
                  last ? "cursor-not-allowed opacity-40" : "hover:opacity-90",
                )}
              >
                Continue
              </button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {last ? (
        <p className="mt-6 text-center text-sm text-[var(--foreground-muted)]">
          End of guided sequence — open the standard simulations workspace for full panels and exports.
        </p>
      ) : null}
    </div>
  );
}
