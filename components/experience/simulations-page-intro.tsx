"use client";

import Link from "next/link";

import { PageIntro } from "@/components/layout/page-intro";

import { usePresentationModeOptional } from "@/components/presentation/presentation-mode-context";

export function SimulationsPageIntro() {
  const mode = usePresentationModeOptional()?.mode ?? "executive";

  if (mode === "present") {
    return (
      <PageIntro eyebrow="Deterministic scenarios" title="Operational simulations">
        <p>
          Story cards stay available for follow-up questions. For a staged tour with curated picks
          and fullscreen propagation, use the{" "}
          <Link href="/dashboard/present" className="sv-text-link font-medium">
            leadership walkthrough
          </Link>
          .
        </p>
      </PageIntro>
    );
  }

  if (mode === "executive") {
    return (
      <PageIntro eyebrow="Deterministic scenarios" title="Operational simulations">
        <p>
          Scenario outcomes, strain, and what to prioritize — composed from deterministic runs on
          your graph. Open analyst altitude for run coverage, skips, and template-level mechanics.
        </p>
      </PageIntro>
    );
  }

  return (
    <PageIntro eyebrow="Deterministic scenarios" title="Operational simulations">
      <p>
        Story cards expose escalation, blast radius, and remediation emphasis; the meta strip below
        summarizes engine coverage. Same narratives power board exports.
      </p>
    </PageIntro>
  );
}
