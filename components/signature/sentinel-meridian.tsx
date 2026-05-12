"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";

import { useOperationalModelOptional } from "@/components/operational-model/operational-model-context";

export type SentinelMeridianStage = {
  depth: number;
  title: string;
  nodeCount: number;
  fragilityHint: number;
};

type SentinelMeridianProps = {
  riskIndex: number;
  stages: readonly SentinelMeridianStage[];
  /** Optional: average of top scenario blast scores for a second “stress lens” cue */
  scenarioBlastPeak?: number | null;
};

/**
 * SentinelView signature visualization — propagation widening from anchor to periphery.
 * Intentionally not a node graph: columns are hop rings from the organizational anchor.
 */
export function SentinelMeridian({
  riskIndex,
  stages,
  scenarioBlastPeak,
}: SentinelMeridianProps) {
  const reduceMotion = useReducedMotion();
  const om = useOperationalModelOptional();
  const pinnedBlast = om?.focus?.blastRadius ?? null;
  const list = stages.length > 0 ? stages : FALLBACK_STAGES;
  const maxNodes = Math.max(1, ...list.map((s) => s.nodeCount));
  const outerReach = list[list.length - 1]?.nodeCount ?? 0;

  return (
    <section
      className="relative overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-strong)] shadow-[var(--shadow-md)]"
      aria-labelledby="sentinel-meridian-heading"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_120%_80%_at_50%_-20%,rgba(30,64,175,0.07),transparent_55%),linear-gradient(180deg,#faf9f7_0%,#f0ebe4_100%)]"
        aria-hidden
      />

      <div className="relative px-5 py-8 sm:px-10 sm:py-10">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--accent-muted)]">
              SentinelView
            </p>
            <h2
              id="sentinel-meridian-heading"
              className="mt-1.5 text-xl font-semibold tracking-tight text-[var(--foreground)] sm:text-2xl"
            >
              The Sentinel Meridian
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--foreground-muted)]">
              A single read of how modeled disruption widens from your anchor into the
              organization — each column is one propagation ring, not a technical attack
              map.
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-start gap-1 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)]/90 px-4 py-3 text-left shadow-[var(--shadow-xs)] md:items-end md:text-right">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
              Prepared risk index
            </p>
            <p className="text-3xl font-semibold tabular-nums leading-none text-[var(--foreground)]">
              {riskIndex}
              <span className="text-base font-medium text-[var(--foreground-muted)]">/100</span>
            </p>
          </div>
        </div>

        {/* Meridian canvas */}
        <div className="relative mt-10 md:mt-12">
          <div className="absolute inset-x-0 bottom-[4.5rem] hidden h-px bg-gradient-to-r from-transparent via-[var(--border-strong)] to-transparent md:block" />

          <div className="relative flex items-end justify-between gap-1.5 sm:gap-2 md:gap-3">
            {list.map((stage, i) => {
              const h = pillarHeight(stage.fragilityHint, stage.nodeCount, maxNodes);
              const widthClass = list.length > 4 ? "max-w-[18%]" : "max-w-[4.5rem]";
              return (
                <motion.div
                  key={`${stage.depth}-${stage.title}`}
                  className={`relative flex min-w-0 flex-1 flex-col items-center ${widthClass}`}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-30px" }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.45,
                    delay: reduceMotion ? 0 : i * 0.07,
                    ease: "easeOut",
                  }}
                >
                  <motion.div
                    className="absolute -top-1 left-1/2 h-16 w-16 -translate-x-1/2 rounded-full bg-[var(--accent)]/[0.06] blur-xl"
                    animate={
                      reduceMotion
                        ? undefined
                        : {
                            opacity: [0.4, 0.75, 0.4],
                            scale: [0.92, 1.05, 0.92],
                          }
                    }
                    transition={{
                      duration: 5 + i * 0.4,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: i * 0.35,
                    }}
                  />
                  <div className="relative z-[2] mb-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[var(--surface)] bg-[var(--foreground)] text-xs font-bold text-[var(--surface)] shadow-[var(--shadow-sm)]">
                    {i + 1}
                  </div>
                  <motion.div
                    className="relative z-[1] w-full rounded-t-2xl border border-b-0 border-[var(--border-strong)] bg-gradient-to-b from-[var(--surface)] to-[var(--muted)]/90 shadow-[var(--shadow-sm)]"
                    initial={{ height: reduceMotion ? h : 28 }}
                    whileInView={{ height: h }}
                    viewport={{ once: true }}
                    transition={{
                      duration: reduceMotion ? 0 : 0.85,
                      delay: reduceMotion ? 0 : 0.12 + i * 0.06,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    style={{ minHeight: 36 }}
                  />
                  <p className="mt-3 text-center text-[10px] font-semibold uppercase leading-tight tracking-wide text-[var(--foreground-subtle)] md:text-[11px]">
                    {stage.title}
                  </p>
                  <p className="mt-1 text-center text-xs tabular-nums text-[var(--foreground-muted)]">
                    {stage.nodeCount} in ring
                  </p>
                </motion.div>
              );
            })}
          </div>

          {/* Pressure packet — travels along base */}
          <motion.div
            className="pointer-events-none absolute left-0 h-[3px] w-[30%] max-w-[11rem] rounded-full bg-gradient-to-r from-transparent via-[var(--accent)]/45 to-transparent blur-[1.5px] sm:max-w-none sm:w-[28%] bottom-[6.75rem] sm:bottom-[5.5rem] md:bottom-[3.25rem]"
            aria-hidden
            animate={
              reduceMotion
                ? { left: "34%" }
                : { left: ["2%", "62%", "2%"] }
            }
            transition={{
              duration: 11,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </div>

        {/* Narrative strip */}
        <div className="mt-10 flex flex-col gap-6 border-t border-[var(--border)] pt-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl space-y-2 text-sm leading-relaxed text-[var(--foreground-muted)]">
            <p>
              <span className="font-semibold text-[var(--foreground)]">Anchor</span>{" "}
              on the left gathers accountability;{" "}
              <span className="font-semibold text-[var(--foreground)]">rings widen</span>{" "}
              as dependencies and connectivity carry modeled stress outward. Taller
              columns carry higher blended fragility in that ring.
            </p>
            <p className="text-xs text-[var(--foreground-subtle)]">
              Outermost modeled ring:{" "}
              <span className="font-semibold text-[var(--foreground)]">
                {outerReach} elements
              </span>{" "}
              in scope within the propagation window.
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center">
            {pinnedBlast != null && pinnedBlast > 0 ? (
              <div className="rounded-[var(--radius-card)] border border-[var(--accent)]/25 bg-[var(--surface)]/95 px-4 py-3 text-sm shadow-[var(--shadow-xs)] transition-[border-color,box-shadow] duration-[var(--motion-duration-slow)] ease-[var(--motion-ease-out)]">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--foreground-subtle)]">
                  Pinned scenario blast
                </p>
                <p className="mt-1 font-semibold tabular-nums text-[var(--foreground)]">
                  {pinnedBlast}
                  <span className="text-xs font-normal text-[var(--foreground-muted)]">/100</span>
                </p>
                {om?.focus?.title ? (
                  <p className="mt-1 line-clamp-2 text-xs text-[var(--foreground-muted)]">
                    {om.focus.title}
                  </p>
                ) : null}
              </div>
            ) : null}
            {scenarioBlastPeak != null && scenarioBlastPeak > 0 ? (
              <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)]/95 px-4 py-3 text-sm shadow-[var(--shadow-xs)]">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--foreground-subtle)]">
                  Scenario stress lens
                </p>
                <p className="mt-1 font-semibold tabular-nums text-[var(--foreground)]">
                  Peak blast (avg top runs) ~{scenarioBlastPeak}
                  <span className="text-xs font-normal text-[var(--foreground-muted)]">/100</span>
                </p>
              </div>
            ) : null}
            <Link
              href="/dashboard/risk"
              className="inline-flex items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium text-[var(--foreground)] shadow-[var(--shadow-xs)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              Relationship intelligence →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

const FALLBACK_STAGES: SentinelMeridianStage[] = [
  { depth: 0, title: "Anchor", nodeCount: 1, fragilityHint: 12 },
  { depth: 1, title: "Direct reach", nodeCount: 2, fragilityHint: 22 },
  { depth: 2, title: "Secondary spread", nodeCount: 3, fragilityHint: 32 },
];

function pillarHeight(fragilityHint: number, nodeCount: number, maxNodes: number): number {
  const spread = 40 + (nodeCount / maxNodes) * 52;
  const stress = (fragilityHint / 100) * 56;
  return Math.round(Math.min(168, Math.max(44, spread + stress)));
}
