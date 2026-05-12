"use client";

import { motion } from "framer-motion";

import type { ScenarioVizSnapshot } from "@/types/risk-viz";

const IMPACT_LABELS: Record<string, string> = {
  operations: "Delivery & coordination",
  revenue: "Revenue continuity",
  compliance: "Assurance load",
  recovery: "Recovery effort",
};

type BlastRadiusVizProps = {
  scenario: ScenarioVizSnapshot;
};

export function BlastRadiusViz({ scenario }: BlastRadiusVizProps) {
  const steps = [...scenario.escalation].sort((a, b) => a.order - b.order);
  const n = Math.max(1, steps.length);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-semibold text-[var(--foreground)]">
          Blast radius progression
        </h3>
        <p className="mt-1 max-w-2xl text-sm text-[var(--foreground-muted)]">
          How widely modeled stress spreads as escalation stages advance — a relative
          scale for leadership, not a forecast of loss.
        </p>
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--foreground-subtle)]">
              Modeled reach
            </p>
            <p className="mt-1 text-3xl font-semibold tabular-nums text-[var(--foreground)]">
              {scenario.blastScore}
              <span className="text-base font-medium text-[var(--foreground-muted)]">
                /100
              </span>
            </p>
            <p className="mt-2 max-w-xl text-sm text-[var(--foreground-muted)]">
              {scenario.blastSummary}
            </p>
          </div>
        </div>

        <div className="mt-6">
          <p className="text-xs font-medium text-[var(--foreground-subtle)]">
            Modeled reach relative to escalation depth
          </p>
          <div className="relative mt-3 h-4 overflow-visible rounded-full bg-[var(--muted)]">
            <motion.div
              className="absolute inset-y-0 left-0 rounded-full bg-[var(--accent)]"
              initial={{ width: 0 }}
              whileInView={{ width: `${scenario.blastScore}%` }}
              viewport={{ once: true }}
              transition={{ duration: 0.85, ease: "easeOut" }}
            />
            {steps.map((step, i) => {
              const pct = ((i + 1) / n) * scenario.blastScore;
              return (
                <motion.span
                  key={step.order}
                  initial={{ scale: 0 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 + i * 0.06, type: "spring", stiffness: 320, damping: 22 }}
                  className="absolute top-1/2 z-10 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--surface)] bg-[var(--foreground)]"
                  style={{ left: `${pct}%` }}
                  title={step.title}
                />
              );
            })}
          </div>
          <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[var(--foreground-muted)]">
            {steps.map((step) => (
              <li key={step.order}>
                <span className="font-semibold text-[var(--foreground)]">{step.order}.</span>{" "}
                {step.title}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 border-t border-[var(--border)] pt-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--foreground-subtle)]">
            Operational disruption by dimension (0–5)
          </p>
          <ul className="mt-4 space-y-3">
            {(Object.entries(scenario.impact) as Array<[string, number]>).map(
              ([key, value], i) => (
                <motion.li
                  key={key}
                  initial={{ opacity: 0, x: -4 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center gap-3"
                >
                  <span className="w-40 shrink-0 text-sm text-[var(--foreground-muted)]">
                    {IMPACT_LABELS[key] ?? key}
                  </span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--muted)]">
                    <motion.div
                      className="h-full rounded-full bg-[#57534e]"
                      initial={{ width: 0 }}
                      whileInView={{ width: `${(value / 5) * 100}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.45, ease: "easeOut" }}
                    />
                  </div>
                  <span className="w-8 shrink-0 text-right text-sm font-medium tabular-nums text-[var(--foreground)]">
                    {value}
                  </span>
                </motion.li>
              ),
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
