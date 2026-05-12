"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";

import { ProgressiveDisclosure, truncateText } from "@/components/layout/progressive-disclosure";
import { useOperationalLensActive } from "@/components/operational-model/operational-lens-catalog";
import { useOperationalModelOptional } from "@/components/operational-model/operational-model-context";
import { cn } from "@/lib/utils/cn";

import type { GraphRelationshipInsights } from "@/types/graph-insights";

type GraphOperationalIntelligenceProps = {
  insights: GraphRelationshipInsights;
};

export function GraphOperationalIntelligence({
  insights,
}: GraphOperationalIntelligenceProps) {
  const om = useOperationalModelOptional();
  const lens = om?.focus;
  const { lens: activeLens, highlightIds } = useOperationalLensActive();

  const mixMax = Math.max(1, ...insights.relationshipMix.map((r) => r.count));

  const rankedTopConnected = useMemo(() => {
    if (highlightIds.size === 0) return insights.topConnected;
    return [...insights.topConnected].sort((a, b) => {
      const ah = highlightIds.has(a.id) ? 1 : 0;
      const bh = highlightIds.has(b.id) ? 1 : 0;
      return bh - ah || b.connectionCount - a.connectionCount || a.label.localeCompare(b.label);
    });
  }, [insights.topConnected, highlightIds]);

  const rankedCascade = useMemo(() => {
    if (highlightIds.size === 0) return insights.cascadeHighlights;
    return [...insights.cascadeHighlights].sort((a, b) => {
      const ah = highlightIds.has(a.id) ? 1 : 0;
      const bh = highlightIds.has(b.id) ? 1 : 0;
      return (
        bh - ah ||
        b.downstreamTouchpoints - a.downstreamTouchpoints ||
        a.label.localeCompare(b.label)
      );
    });
  }, [insights.cascadeHighlights, highlightIds]);

  const glanceBullets = useMemo(
    () => insights.insightBullets.slice(0, 3),
    [insights.insightBullets],
  );
  const extraInsightCount = Math.max(0, insights.insightBullets.length - glanceBullets.length);

  const atAGlanceSummary = useMemo(() => {
    const pressure = truncateText(insights.dependencyPressureSummary, 180);
    if (glanceBullets.length === 0) return pressure;
    return (
      <>
        <p className="text-[var(--foreground)]">{pressure}</p>
        <ul className="mt-3 list-none space-y-2 border-t border-[var(--border)] pt-3">
          {glanceBullets.map((line) => (
            <li key={line} className="flex gap-2 text-sm leading-relaxed">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--accent)]" />
              <span>{line}</span>
            </li>
          ))}
        </ul>
        {extraInsightCount > 0 ? (
          <p className="mt-3 text-xs text-[var(--foreground-subtle)]">
            +{extraInsightCount} more in the full insight list below.
          </p>
        ) : null}
      </>
    );
  }, [extraInsightCount, glanceBullets, insights.dependencyPressureSummary]);

  return (
    <div className="flex flex-col gap-8">
      <section className="rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-gradient-to-br from-[var(--surface)] to-[var(--surface-muted)]/50 p-5 sm:p-6">
        <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
          At a glance
        </h3>
        {lens ? (
          <p className="mt-3 border-l-2 border-[var(--accent)]/35 pl-3 text-[0.8125rem] leading-relaxed text-[var(--foreground-muted)] transition-[border-color] duration-[var(--motion-duration-slow)] ease-[var(--motion-ease-out)]">
            <span className="font-medium text-[var(--foreground)]">{lens.title}</span>
            <span className="text-[var(--foreground-subtle)]"> · </span>
            Modeled blast <span className="tabular-nums font-medium">{lens.blastRadius}</span>
            /100 in the same graph these signals summarize — structure and scenario lens stay
            aligned.
          </p>
        ) : null}
        {activeLens ? (
          <div className="mt-4 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-muted)]/40 px-3 py-3 text-[0.8125rem] leading-relaxed text-[var(--foreground-muted)]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
              Scenario-linked dependency context
            </p>
            <ul className="mt-2 list-none space-y-1.5">
              {activeLens.contextLines.slice(0, 3).map((line) => (
                <li key={line} className="flex gap-2">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--accent)]/70" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            {activeLens.layerContextLines.length > 0 ? (
              <>
                <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
                  Operational layer strain
                </p>
                <ul className="mt-2 list-none space-y-1.5">
                  {activeLens.layerContextLines.slice(0, 3).map((line) => (
                    <li key={line} className="flex gap-2">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--accent)]/45" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
            {activeLens.weaknessTitles.length > 0 ? (
              <p className="mt-3 text-xs text-[var(--foreground-subtle)]">
                Surfaced gaps include {activeLens.weaknessTitles.slice(0, 4).join(", ")}
                {activeLens.weaknessTitles.length > 4 ? "…" : ""} — relationship panels prioritize
                entities touched in the propagation envelope.
              </p>
            ) : null}
          </div>
        ) : null}
        <div className="mt-3 text-sm leading-relaxed text-[var(--foreground-muted)]">
          {atAGlanceSummary}
        </div>
      </section>

      <ProgressiveDisclosure
        title="Dependency clusters & operational pathways"
        badge="Structure"
        summary="How edges bundle between roles and how work moves in coarse lanes — open when you need the structural story behind the headline."
        learnMoreLabel="Show clusters & pathways"
        showLessLabel="Hide clusters & pathways"
        defaultOpen={false}
      >
        <div className="flex flex-col gap-10">
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
              Dependency clusters
            </h4>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--foreground-muted)]">
              Relationship bundles derived from how edges land between operational roles — not
              community detection or graph partitions.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {insights.clusters.map((c, i) => (
                <motion.article
                  key={c.id}
                  initial={{ opacity: 0, y: 8 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ delay: i * 0.05, duration: 0.35 }}
                  className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-sm)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h5 className="text-sm font-semibold text-[var(--foreground)]">{c.title}</h5>
                    <span className="shrink-0 rounded-md bg-[var(--muted)] px-2 py-0.5 text-xs font-semibold tabular-nums text-[var(--foreground)]">
                      {c.edgeCount} edges
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--foreground-muted)]">
                    {c.description}
                  </p>
                  <div className="mt-4">
                    <div className="flex justify-between text-[10px] font-medium uppercase tracking-wide text-[var(--foreground-subtle)]">
                      <span>Relative emphasis</span>
                      <span>{c.heat}%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--muted)]">
                      <motion.div
                        className="h-full rounded-full bg-[var(--accent)]"
                        initial={{ width: 0 }}
                        whileInView={{ width: `${c.heat}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.55, delay: 0.1 + i * 0.04 }}
                      />
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>

          <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface-muted)]/50 p-5 sm:p-6">
            <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
              Operational pathways (grouped)
            </h4>
            <p className="mt-2 text-sm text-[var(--foreground-muted)]">
              How work and disruption move in three coarse lanes — counts use the same
              propagation-class edges as simulations.
            </p>
            <ol className="mt-5 space-y-4">
              {insights.pathways.map((lane, i) => (
                <motion.li
                  key={lane.id}
                  initial={{ opacity: 0, x: -6 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.06 }}
                  className="flex flex-col gap-2 border-l-2 border-[var(--accent)] pl-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--foreground)]">{lane.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--foreground-muted)]">
                      {lane.description}
                    </p>
                  </div>
                  <span className="shrink-0 text-lg font-semibold tabular-nums text-[var(--foreground)]">
                    {lane.edgeCount}
                  </span>
                </motion.li>
              ))}
            </ol>
          </div>
        </div>
      </ProgressiveDisclosure>

      <ProgressiveDisclosure
        title="Mix, pressure & most connected"
        badge="Signals"
        summary="Edge-type mix, dependency pressure wording, and ranked anchors — for when you need numeric backing without the cascade view."
        learnMoreLabel="Show mix & rankings"
        showLessLabel="Hide mix & rankings"
        defaultOpen={false}
        variant="muted"
      >
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
              Relationship mix &amp; heat
            </h4>
            <p className="mt-2 text-xs text-[var(--foreground-muted)]">
              Proportional view of dependency-class edge types in the model.
            </p>
            <ul className="mt-4 space-y-3">
              {insights.relationshipMix.map((row, i) => (
                <li key={row.kind}>
                  <div className="flex justify-between text-sm">
                    <span className="text-[var(--foreground)]">{row.label}</span>
                    <span className="tabular-nums text-[var(--foreground-muted)]">{row.count}</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[var(--muted)]">
                    <motion.div
                      className="h-full rounded-full bg-[#57534e]"
                      initial={{ width: 0 }}
                      whileInView={{ width: `${(row.count / mixMax) * 100}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: i * 0.04 }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
            <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
              Dependency pressure (summary)
            </h4>
            <p className="mt-3 text-sm leading-relaxed text-[var(--foreground)]">
              {insights.dependencyPressureSummary}
            </p>
          </div>
        </div>

        <div className="mt-10">
          <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
            Most connected entities
          </h4>
          <p className="mt-2 text-sm text-[var(--foreground-muted)]">
            Ranked by endpoints on propagation-class edges, then blended with preparatory
            scores — highlights where relationship density meets modeled intensity.
          </p>
          <ul className="mt-4 space-y-3">
            {rankedTopConnected.map((row, i) => (
              <li
                key={row.id}
                className={cn(
                  "rounded-[var(--radius-card)] border bg-[var(--surface)] px-4 py-3 shadow-[var(--shadow-xs)] transition-[border-color,box-shadow] duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)]",
                  highlightIds.has(row.id)
                    ? "border-[var(--accent)]/40 ring-1 ring-[var(--accent)]/[0.12]"
                    : "border-[var(--border)]",
                )}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[var(--foreground)]">
                      {row.label}
                    </p>
                    <p className="text-xs capitalize text-[var(--foreground-subtle)]">
                      {row.kind.replace(/_/g, " ")} · {row.connectionCount} connections ·{" "}
                      {row.inboundDependencyEdges} inbound depends_on
                    </p>
                  </div>
                  <span className="text-xs font-medium text-[var(--foreground-muted)]">
                    Score {row.nodeScore}
                  </span>
                </div>
                <div className="mt-2">
                  <div className="flex justify-between text-[10px] uppercase tracking-wide text-[var(--foreground-subtle)]">
                    <span>Pressure index</span>
                    <span>{row.pressureIndex}</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[var(--muted)]">
                    <motion.div
                      className="h-full rounded-full bg-[var(--accent)]"
                      initial={{ width: 0 }}
                      whileInView={{ width: `${row.pressureIndex}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.45, delay: i * 0.03 }}
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>
          {rankedTopConnected.length === 0 ? (
            <p className="mt-3 text-sm text-[var(--foreground-muted)]">
              No propagation-class edges yet — add dependencies to populate this ranking.
            </p>
          ) : null}
        </div>
      </ProgressiveDisclosure>

      <ProgressiveDisclosure
        title="Cascade exposure & concentration"
        badge="Depth"
        summary="Downstream cones and concentration callouts — modeled reasoning for leaders who want consequence detail after the scan."
        learnMoreLabel="Show cascade & concentration"
        showLessLabel="Hide cascade & concentration"
        defaultOpen={false}
      >
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
            Cascade exposure highlights
          </h4>
          <p className="mt-2 text-sm text-[var(--foreground-muted)]">
            Systems, workflows, vendors, and assets with the widest modeled downstream cones
            within the propagation window.
          </p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {rankedCascade.map((row, i) => (
              <motion.div
                key={row.id}
                initial={{ opacity: 0, y: 6 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className={cn(
                  "rounded-[var(--radius-card)] border bg-gradient-to-br from-[var(--surface)] to-[var(--surface-muted)]/80 p-4 transition-[border-color,box-shadow] duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)]",
                  highlightIds.has(row.id)
                    ? "border-[var(--accent)]/40 ring-1 ring-[var(--accent)]/[0.12]"
                    : "border-[var(--border)]",
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[var(--foreground)]">{row.label}</p>
                    <p className="text-xs capitalize text-[var(--foreground-subtle)]">
                      {row.kind.replace(/_/g, " ")}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 py-1 text-xs font-semibold tabular-nums text-[var(--foreground)]">
                    {row.downstreamTouchpoints}
                  </span>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-[var(--foreground-muted)]">
                  {row.summary}
                </p>
              </motion.div>
            ))}
          </div>
          {rankedCascade.length === 0 ? (
            <p className="mt-3 text-sm text-[var(--foreground-muted)]">
              No qualifying downstream cones yet — widen dependencies or add systems and
              workflows to the graph.
            </p>
          ) : null}
        </div>

        <div className="mt-8 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
          <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
            Concentration callouts
          </h4>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[var(--foreground-muted)]">
            {insights.concentrationCallouts.map((line) => (
              <li key={line} className="flex gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>
      </ProgressiveDisclosure>

      <ProgressiveDisclosure
        title="Full relationship insight list"
        badge="Reference"
        summary={
          insights.insightBullets.length > 0
            ? `${insights.insightBullets.length} modeled takeaways — same items as above, complete for reading or export context.`
            : "No generated bullets yet."
        }
        learnMoreLabel="Show all insights"
        showLessLabel="Hide all insights"
        defaultOpen={false}
        variant="muted"
      >
        <ul className="space-y-3 text-sm leading-relaxed text-[var(--foreground-muted)]">
          {insights.insightBullets.map((line) => (
            <li key={line} className="flex gap-2">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--foreground-subtle)]" />
              <span>{line}</span>
            </li>
          ))}
        </ul>
      </ProgressiveDisclosure>

      <ProgressiveDisclosure
        title="Model inventory"
        badge="Audit"
        summary="Raw counts by node kind — useful for auditors; keep collapsed during executive review."
        learnMoreLabel="Show inventory counts"
        showLessLabel="Hide inventory counts"
        defaultOpen={false}
      >
        <p className="mb-4 text-xs text-[var(--foreground-muted)]">
          Raw counts by node kind — useful for auditors; lead with clusters and rankings above
          for operational storytelling.
        </p>
        <div className="flex flex-wrap gap-2">
          {Object.entries(insights.inventoryByKind)
            .filter(([, v]) => v > 0)
            .sort((a, b) => b[1] - a[1])
            .map(([kind, value]) => (
              <span
                key={kind}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-1.5 text-xs text-[var(--foreground)]"
              >
                <span className="capitalize text-[var(--foreground-muted)]">
                  {kind.replace(/_/g, " ")}
                </span>
                <span className="font-semibold tabular-nums">{value}</span>
              </span>
            ))}
        </div>
      </ProgressiveDisclosure>
    </div>
  );
}
