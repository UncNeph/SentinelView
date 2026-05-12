"use client";

import Link from "next/link";

import { PageIntro } from "@/components/layout/page-intro";

import { usePresentationModeOptional } from "@/components/presentation/presentation-mode-context";

export function RiskGraphPageIntro() {
  const mode = usePresentationModeOptional()?.mode ?? "executive";

  if (mode === "present") {
    return (
      <PageIntro eyebrow="Operational model" title="Organizational relationship model">
        <p>
          Concentration and dependency posture without analyst-only clutter. Pair this view with the{" "}
          <Link href="/dashboard/present" className="sv-text-link font-medium">
            walkthrough
          </Link>{" "}
          when you want scripted pacing for leadership.
        </p>
      </PageIntro>
    );
  }

  if (mode === "executive") {
    return (
      <PageIntro eyebrow="Operational model" title="Organizational relationship model">
        <p>
          Concentration, dependency posture, and where modeled stress concentrates — without stepping into
          full propagation mechanics. Switch altitude when you need scoring inputs and relationship
          clusters in depth.
        </p>
      </PageIntro>
    );
  }

  return (
    <PageIntro eyebrow="Operational model" title="Organizational relationship model">
      <p>
        Prepared index breakdown, relationship clusters, cascade highlights, and the visualization
        shell — all fed by the same graph and deterministic scenario engine as the executive briefing.
      </p>
    </PageIntro>
  );
}
