"use client";

import { motion } from "framer-motion";

export function ExecutiveWelcomePanel({
  organizationName,
}: {
  organizationName: string;
}) {
  return (
    <motion.section
      className="max-w-3xl"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.26, ease: [0.22, 0.4, 0, 1] }}
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
        Overview
      </p>
      <h2 className="mt-2 text-xl font-semibold tracking-tight text-[var(--foreground)] sm:text-2xl">
        Welcome{organizationName ? `, ${organizationName}` : ""}
      </h2>
        <p className="mt-4 text-[0.9375rem] leading-relaxed text-[var(--foreground-muted)]">
        Your workspace connects profiling, the risk graph, and deterministic scenario runs into
        leadership-readable narratives — grounded in what you have modeled and explainable
        end to end.
      </p>
      <ul className="mt-6 space-y-3 border-l-2 border-[var(--border)] pl-5 text-sm leading-relaxed text-[var(--foreground-muted)]">
        <li>Refine profiling and graph detail to sharpen modeled exposure and cascade clarity.</li>
        <li>Review scenario runs for escalation paths and prioritized stabilizing moves.</li>
        <li>Export the executive report for board- or committee-ready reading.</li>
      </ul>
    </motion.section>
  );
}
