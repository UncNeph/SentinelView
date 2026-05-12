"use client";

import { motion } from "framer-motion";

import type { ScenarioVizSnapshot } from "@/types/risk-viz";

const CATEGORY_LABEL: Record<string, string> = {
  identity: "Identity",
  resilience: "Resilience",
  vendor: "Vendor",
  access: "Access",
  governance: "Governance",
};

type RemediationVizModuleProps = {
  scenario: ScenarioVizSnapshot;
};

export function RemediationVizModule({ scenario }: RemediationVizModuleProps) {
  const items = [...scenario.remediations].sort((a, b) => a.rank - b.rank);
  const maxScore = Math.max(1, ...items.map((r) => r.priorityScore));

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-semibold text-[var(--foreground)]">
          Remediation visualization
        </h3>
        <p className="mt-1 max-w-2xl text-sm text-[var(--foreground-muted)]">
          Priorities for this scenario, sized by modeled value — concise enough for an
          operations review or committee pre-read.
        </p>
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-[var(--foreground-muted)]">
          No ranked remediations for this run — enrich the graph to unlock specific
          actions.
        </p>
      ) : (
        <ol className="space-y-4">
          {items.map((r, i) => (
            <motion.li
              key={`${r.rank}-${r.title}`}
              layout
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06, duration: 0.35 }}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--muted)] text-xs font-semibold text-[var(--foreground)]">
                  {r.rank}
                </span>
                <span className="rounded-md border border-[var(--border)] bg-[var(--background)] px-2 py-0.5 text-xs text-[var(--foreground-muted)]">
                  {CATEGORY_LABEL[r.category] ?? r.category}
                </span>
              </div>
              <p className="mt-3 text-sm font-semibold text-[var(--foreground)]">{r.title}</p>
              <div className="mt-3">
                <div className="flex justify-between text-xs text-[var(--foreground-subtle)]">
                  <span>Relative priority (modeled)</span>
                  <span className="tabular-nums">{r.priorityScore}</span>
                </div>
                <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-[var(--muted)]">
                  <motion.div
                    className="h-full rounded-full bg-[var(--accent)]"
                    initial={{ width: 0 }}
                    whileInView={{ width: `${(r.priorityScore / maxScore) * 100}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.55, ease: "easeOut" }}
                  />
                </div>
              </div>
            </motion.li>
          ))}
        </ol>
      )}
    </div>
  );
}
