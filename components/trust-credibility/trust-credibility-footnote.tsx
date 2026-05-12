import type { TrustGraphScoringFacts } from "@/types/trust-credibility";

type TrustCredibilityFootnoteProps = {
  facts: Pick<TrustGraphScoringFacts, "graphGeneratedAt" | "nodeCount" | "edgeCount">;
  className?: string;
};

/**
 * Single-line contextual reminder for cards and footers.
 */
export function TrustCredibilityFootnote({ facts, className }: TrustCredibilityFootnoteProps) {
  const when = new Date(facts.graphGeneratedAt).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
  return (
    <p
      className={
        className ??
        "text-xs leading-relaxed text-[var(--foreground-subtle)]"
      }
    >
      Reflects the modeled graph as of {when} ({facts.nodeCount} elements, {facts.edgeCount} relationships).
      Outputs describe structural posture and scenario mechanics — not forecasts of incidents or losses.
    </p>
  );
}
