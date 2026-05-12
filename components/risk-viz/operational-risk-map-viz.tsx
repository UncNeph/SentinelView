"use client";

import { motion } from "framer-motion";

import type { OperationalZoneViz } from "@/types/risk-viz";

type OperationalRiskMapVizProps = {
  zones: readonly OperationalZoneViz[];
  riskIndex: number;
};

export function OperationalRiskMapViz({ zones, riskIndex }: OperationalRiskMapVizProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-semibold text-[var(--foreground)]">
          Operational risk map
        </h3>
        <p className="mt-1 max-w-2xl text-sm text-[var(--foreground-muted)]">
          Five zones group graph elements the way executives reason about work — not a
          node diagram. Bars reflect modeled preparatory scores in each zone.
        </p>
        <p className="mt-2 text-xs text-[var(--foreground-subtle)]">
          Prepared risk index for the organization:{" "}
          <span className="font-semibold text-[var(--foreground)]">{riskIndex}</span>
          /100
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {zones.map((zone, i) => (
          <motion.article
            key={zone.id}
            layout
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-32px" }}
            transition={{ delay: i * 0.06, duration: 0.4 }}
            className="flex flex-col rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm"
          >
            <h4 className="text-sm font-semibold text-[var(--foreground)]">{zone.title}</h4>
            <p className="mt-2 flex-1 text-xs leading-relaxed text-[var(--foreground-muted)]">
              {zone.description}
            </p>
            <p className="mt-4 text-xs text-[var(--foreground-subtle)]">
              {zone.nodeCount} modeled element{zone.nodeCount === 1 ? "" : "s"}
            </p>
            <div className="mt-3 space-y-2">
              <div>
                <div className="flex justify-between text-xs text-[var(--foreground-subtle)]">
                  <span>Average intensity</span>
                  <span className="tabular-nums">{zone.avgRiskScore}</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-[var(--muted)]">
                  <motion.div
                    className="h-full rounded-full bg-[var(--accent)]"
                    initial={{ width: 0 }}
                    whileInView={{ width: `${zone.avgRiskScore}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs text-[var(--foreground-subtle)]">
                  <span>Peak in zone</span>
                  <span className="tabular-nums">{zone.maxRiskScore}</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-[var(--muted)]">
                  <motion.div
                    className="h-full rounded-full bg-[#a8a29e]"
                    initial={{ width: 0 }}
                    whileInView={{ width: `${zone.maxRiskScore}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.55, ease: "easeOut", delay: 0.05 }}
                  />
                </div>
              </div>
            </div>
          </motion.article>
        ))}
      </div>
    </div>
  );
}
