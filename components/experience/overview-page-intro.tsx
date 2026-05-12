"use client";

import Link from "next/link";

import { PageIntro } from "@/components/layout/page-intro";

import { usePresentationModeOptional } from "@/components/presentation/presentation-mode-context";

export function OverviewPageIntro() {
  const mode = usePresentationModeOptional()?.mode ?? "executive";

  if (mode === "present") {
    return (
      <PageIntro eyebrow="Overview" title="Operational command center">
        <p>
          Presentation altitude keeps the room focused. When you are ready to narrate posture and
          scenarios in order, open the{" "}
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
      <PageIntro eyebrow="Overview" title="Operational command center">
        <p>
          Posture, resilience interpretation, scenario outcomes, and coordination priorities in one
          sweep — same deterministic engine as technical review, tuned for leadership altitude.
        </p>
      </PageIntro>
    );
  }

  return (
    <PageIntro eyebrow="Overview" title="Operational command center">
      <p>
        Meridian propagation, briefing narrative, and simulation exports share one model. Use this
        altitude when you need graph scale, scoring lineage, and chain-level context alongside the
        executive read.
      </p>
    </PageIntro>
  );
}
