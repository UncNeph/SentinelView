"use client";

import { motion } from "framer-motion";

import { cn } from "@/lib/utils/cn";

import type { DependencyEdgeMix, DependencyHubViz } from "@/types/risk-viz";

type DependencyOverviewVizProps = {
  edges: readonly DependencyEdgeMix[];
  hubs: readonly DependencyHubViz[];
  hubSignal: string;
  /** Subtle link to the shared operational model lens */
  modelContextLinked?: boolean;
  /** Graph node ids in the active scenario propagation / chain footprint */
  highlightHubIds?: ReadonlySet<string>;
};

export function DependencyOverviewViz({
  edges,
  hubs,
  hubSignal,
  modelContextLinked = false,
  highlightHubIds,
}: DependencyOverviewVizProps) {
  const max = Math.max(1, ...edges.map((e) => e.count));

  return (
    <div
      className={cn(
        "grid gap-8 lg:grid-cols-5",
        "rounded-[var(--radius-card)] transition-[box-shadow,background-color] duration-[var(--motion-duration-slow)] ease-[var(--motion-ease-out)]",
        modelContextLinked &&
          "bg-[var(--muted)]/15 ring-1 ring-[var(--accent)]/[0.12] -mx-1 px-1 py-1 sm:-mx-2 sm:px-2 sm:py-2",
      )}
    >
      <div className="space-y-4 lg:col-span-3">
        <div>
          <h3 className="text-sm font-semibold text-[var(--foreground)]">
            How work connects in the model
          </h3>
          <p className="mt-1 text-sm text-[var(--foreground-muted)]">
            Aggregated relationship mix — not every edge, just the operational picture
            leadership needs.
          </p>
        </div>
        <ul className="space-y-4">
          {edges.length === 0 ? (
            <li className="text-sm text-[var(--foreground-muted)]">
              Add dependency-style edges to see how delivery connects to systems and
              vendors.
            </li>
          ) : (
            edges.map((row, i) => (
              <motion.li
                key={row.kind}
                initial={{ opacity: 0, x: -8 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ delay: i * 0.05, duration: 0.35 }}
                className="space-y-1.5"
              >
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="font-medium text-[var(--foreground)]">{row.label}</span>
                  <span className="tabular-nums text-[var(--foreground-muted)]">
                    {row.count}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[var(--muted)]">
                  <motion.div
                    className="h-full rounded-full bg-[var(--accent)]"
                    initial={{ width: 0 }}
                    whileInView={{ width: `${(row.count / max) * 100}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                  />
                </div>
              </motion.li>
            ))
          )}
        </ul>
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-5 lg:col-span-2">
        <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--foreground-subtle)]">
          Shared dependency points
        </h4>
        <p className="mt-2 text-sm text-[var(--foreground-muted)]">{hubSignal}</p>
        <ul className="mt-4 space-y-3">
          {hubs.length === 0 ? (
            <li className="text-sm text-[var(--foreground-muted)]">
              No multi-source hubs yet — cascades will read cleaner once several teams rely
              on the same anchor.
            </li>
          ) : (
            hubs.map((hub, i) => {
              const inScenario = highlightHubIds?.has(hub.nodeId) ?? false;
              return (
              <motion.li
                key={hub.nodeId}
                initial={{ opacity: 0, y: 6 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06, duration: 0.35 }}
                className={cn(
                  "rounded-lg border bg-[var(--surface)] px-3 py-2 transition-[box-shadow,border-color] duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)]",
                  inScenario
                    ? "border-[var(--accent)]/35 ring-1 ring-[var(--accent)]/[0.14]"
                    : "border-[var(--border)]",
                )}
              >
                <p className="text-sm font-medium text-[var(--foreground)]">{hub.label}</p>
                <p className="mt-1 text-xs text-[var(--foreground-muted)]">
                  {hub.inboundDependsOn} inbound operational{" "}
                  {hub.inboundDependsOn === 1 ? "dependency" : "dependencies"}
                </p>
              </motion.li>
            );
            })
          )}
        </ul>
      </div>
    </div>
  );
}
