import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import type { GraphRelationshipInsights } from "@/types/graph-insights";

type GraphRelationshipExecutiveSummaryProps = {
  insights: GraphRelationshipInsights;
  nodeCount: number;
  edgeCount: number;
}

/**
 * Uses the same `GraphRelationshipInsights` payload as the analyst graph panel — narrative only.
 */
export function GraphRelationshipExecutiveSummary({
  insights,
  nodeCount,
  edgeCount,
}: GraphRelationshipExecutiveSummaryProps) {
  const bullets = insights.insightBullets.slice(0, 4);
  const mixLine = insights.relationshipMix
    .slice(0, 3)
    .map((r) => `${r.label} (${r.count})`)
    .join(" · ");

  return (
    <Card className="overflow-hidden shadow-[var(--shadow-md)]">
      <CardHeader className="border-b border-[var(--border)] bg-[var(--surface-muted)]/60">
        <CardTitle>Relationship posture</CardTitle>
        <CardDescription>
          {edgeCount} propagation-class relationships across {nodeCount} modeled elements — summarized
          for coordination context. Analyst altitude exposes ranked pathways and clusters.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 pt-6">
        {mixLine ? (
          <p className="text-xs font-medium uppercase tracking-[0.08em] text-[var(--foreground-subtle)]">
            Mix · {mixLine}
          </p>
        ) : null}
        <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-[var(--foreground-muted)]">
          {bullets.map((b, i) => (
            <li key={i}>{b}</li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
