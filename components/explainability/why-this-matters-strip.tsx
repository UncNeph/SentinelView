"use client";

import { ProgressiveDisclosure } from "@/components/layout/progressive-disclosure";

type WhyThisMattersStripProps = {
  whyItMatters: string;
  headline: string;
  /** First propagation rationale line ties scores to structure */
  anchorLine?: string;
};

/**
 * “Why this matters” with optional deeper tie to headline + structural anchor — no chat affordances.
 */
export function WhyThisMattersStrip({ whyItMatters, headline, anchorLine }: WhyThisMattersStripProps) {
  return (
    <div className="space-y-4">
      <p className="text-sm font-medium leading-relaxed text-[var(--foreground)]">{whyItMatters}</p>
      <ProgressiveDisclosure
        title="How this ties to the headline"
        badge="Context"
        summary="One-line orientation plus the first structural propagation note — open when you need the bridge from score to story."
        learnMoreLabel="Show tie-in"
        showLessLabel="Hide tie-in"
        defaultOpen={false}
        variant="muted"
      >
        <p className="text-sm leading-relaxed text-[var(--foreground-muted)]">{headline}</p>
        {anchorLine ? (
          <p className="mt-3 text-sm leading-relaxed text-[var(--foreground)]">
            <span className="font-medium text-[var(--foreground-subtle)]">Propagation anchor: </span>
            {anchorLine}
          </p>
        ) : null}
      </ProgressiveDisclosure>
    </div>
  );
}
