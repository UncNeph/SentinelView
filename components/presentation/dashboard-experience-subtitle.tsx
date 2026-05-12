"use client";

import { usePresentationModeOptional } from "@/components/presentation/presentation-mode-context";

export function DashboardExperienceSubtitle() {
  const ctx = usePresentationModeOptional();
  const mode = ctx?.mode ?? "executive";

  if (mode === "present") {
    return (
      <p className="mt-3 max-w-2xl text-[0.9375rem] leading-relaxed text-[var(--foreground-muted)]">
        Presentation altitude keeps navigation tight and favors a steady walkthrough of posture,
        curated scenarios, and propagation playback — same deterministic engine, staged for the
        room.
      </p>
    );
  }

  if (mode === "executive") {
    return (
      <p className="mt-3 max-w-2xl text-[0.9375rem] leading-relaxed text-[var(--foreground-muted)]">
        One resilience engine and graph — altitude shifts how much chain-level and scoring detail
        surfaces. Here the view favors posture, interpretation, and coordination signals for
        leadership review.
      </p>
    );
  }

  return (
    <p className="mt-3 max-w-2xl text-[0.9375rem] leading-relaxed text-[var(--foreground-muted)]">
      Same engine, deeper instrumentation: propagation classes, scoring inputs, relationship
      structure, and simulation mechanics stay available without leaving the command center.
    </p>
  );
}
