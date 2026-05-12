"use client";

import { AnimatePresence, motion } from "framer-motion";

import type { ScenarioVizSnapshot } from "@/types/risk-viz";

const MECHANISM_READABLE: Record<string, string> = {
  credential_compromise: "Credential stress",
  lateral_movement: "Lateral spread",
  privilege_abuse: "Privileged use",
  data_impact: "Data / records",
  service_degradation: "Service strain",
  vendor_dependency: "Vendor channel",
  recovery_stress: "Recovery load",
  governance_gap: "Governance gap",
};

type CascadeTimelineVizProps = {
  scenario: ScenarioVizSnapshot;
};

export function CascadeTimelineViz({ scenario }: CascadeTimelineVizProps) {
  const steps = [...scenario.escalation].sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-sm font-semibold text-[var(--foreground)]">
          Escalation relationships
        </h3>
        <p className="mt-1 max-w-2xl text-sm text-[var(--foreground-muted)]">
          Ordered stages show how one operational strain hands off to the next in this
          scenario — relationships matter more than technical labels.
        </p>
      </div>

      <div className="relative pl-6">
        <div className="absolute bottom-2 left-[11px] top-2 w-px bg-[var(--border)]" />
        <ul className="space-y-6">
          <AnimatePresence initial={false}>
            {steps.map((step, i) => (
              <motion.li
                key={`${step.order}-${step.title}`}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.07, duration: 0.35 }}
                className="relative"
              >
                <span className="absolute -left-6 top-2 flex h-6 w-6 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-xs font-semibold text-[var(--foreground)]">
                  {step.order}
                </span>
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 shadow-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-[var(--foreground)]">
                      {step.title}
                    </p>
                    <span className="rounded-md bg-[var(--muted)] px-2 py-0.5 text-xs text-[var(--foreground-muted)]">
                      {MECHANISM_READABLE[step.mechanism] ?? step.mechanism.replace(/_/g, " ")}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--foreground-muted)]">
                    {step.narrative}
                  </p>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>

      <div>
        <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--foreground-subtle)]">
          Operational disruption footprint
        </h4>
        <p className="mt-2 text-sm text-[var(--foreground-muted)]">
          {scenario.affectedTotal} modeled elements in cascade scope, grouped by role in
          the graph.
        </p>
        <dl className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(scenario.affectedByKind)
            .sort((a, b) => b[1] - a[1])
            .map(([kind, count], i) => (
              <motion.div
                key={kind}
                initial={{ opacity: 0, y: 4 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.04 }}
                className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm"
              >
                <dt className="capitalize text-[var(--foreground-muted)]">{kind.replace(/_/g, " ")}</dt>
                <dd className="font-semibold tabular-nums text-[var(--foreground)]">{count}</dd>
              </motion.div>
            ))}
        </dl>
      </div>

      {scenario.cascadeNarrative.length > 0 ? (
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--foreground-subtle)]">
            Cascade narrative
          </h4>
          <ul className="mt-3 space-y-2">
            {scenario.cascadeNarrative.map((line, i) => (
              <motion.li
                key={line}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="rounded-lg border border-dashed border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm leading-relaxed text-[var(--foreground-muted)]"
              >
                {line}
              </motion.li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
