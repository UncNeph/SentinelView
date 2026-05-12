"use client";

import { motion } from "framer-motion";

import { cn } from "@/lib/utils/cn";

import type { PropagationStageViz } from "@/types/risk-viz";

type PropagationFlowVizProps = {
  stages: readonly PropagationStageViz[];
  maxHops: number;
  modelContextLinked?: boolean;
  /** Optional line tying aggregate rings to the active scenario lens */
  scenarioLensNote?: string;
};

export function PropagationFlowViz({
  stages,
  maxHops,
  modelContextLinked = false,
  scenarioLensNote,
}: PropagationFlowVizProps) {
  if (stages.length === 0) {
    return (
      <p className="text-sm text-[var(--foreground-muted)]">
        Propagation layers appear once the graph has an organizational anchor and linked
        dependencies.
      </p>
    );
  }

  return (
    <div
      className={cn(
        "space-y-6",
        "rounded-[var(--radius-card)] transition-[box-shadow,background-color] duration-[var(--motion-duration-slow)] ease-[var(--motion-ease-out)]",
        modelContextLinked &&
          "bg-[var(--muted)]/15 ring-1 ring-[var(--accent)]/[0.12] -mx-1 px-1 py-1 sm:-mx-2 sm:px-2 sm:py-2",
      )}
    >
      <div>
        <h3 className="text-sm font-semibold text-[var(--foreground)]">
          How disruption can travel
        </h3>
        <p className="mt-1 max-w-2xl text-sm text-[var(--foreground-muted)]">
          Each column is a ring of reach from your anchor — counts only, so the story stays
          legible. The model evaluates up to {maxHops} hops for simulations.
        </p>
        {scenarioLensNote ? (
          <p className="mt-3 max-w-2xl border-l-2 border-[var(--accent)]/30 pl-3 text-xs leading-relaxed text-[var(--foreground-muted)]">
            {scenarioLensNote}
          </p>
        ) : null}
      </div>

      <div className="relative">
        <div className="absolute left-0 right-0 top-[52px] hidden h-px bg-[var(--border)] md:block" />
        <motion.div
          className="absolute left-0 top-[48px] hidden h-1 w-24 rounded-full bg-gradient-to-r from-[var(--accent)] to-transparent md:block"
          initial={{ opacity: 0, x: 0 }}
          animate={{ opacity: [0.4, 1, 0.4], x: [0, 120, 240] }}
          transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
          style={{ maxWidth: "min(60%, 420px)" }}
        />

        <div className="grid gap-4 md:grid-cols-5">
          {stages.map((stage, i) => (
            <motion.div
              key={stage.title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-24px" }}
              transition={{ delay: i * 0.08, duration: 0.4, ease: "easeOut" }}
              className="relative flex flex-col rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm"
            >
              <span className="text-xs font-semibold uppercase tracking-wide text-[var(--foreground-subtle)]">
                {stage.title}
              </span>
              <p className="mt-3 text-2xl font-semibold tabular-nums text-[var(--foreground)]">
                {stage.nodeCount}
              </p>
              <p className="text-xs text-[var(--foreground-muted)]">nodes in ring</p>
              <div className="mt-4 space-y-1">
                <p className="text-xs font-medium text-[var(--foreground-subtle)]">
                  Fragility hint
                </p>
                <div className="h-1.5 overflow-hidden rounded-full bg-[var(--muted)]">
                  <motion.div
                    className="h-full rounded-full bg-[#78716c]"
                    initial={{ width: 0 }}
                    whileInView={{ width: `${stage.fragilityHint}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.55, ease: "easeOut" }}
                  />
                </div>
              </div>
              {stage.sampleLabels.length > 0 ? (
                <ul className="mt-4 space-y-1 text-xs text-[var(--foreground-muted)]">
                  {stage.sampleLabels.map((label) => (
                    <li key={label} className="truncate" title={label}>
                      · {label}
                    </li>
                  ))}
                </ul>
              ) : null}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
