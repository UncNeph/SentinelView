import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import type { PreparedRiskIndexResult } from "@/types/prepared-risk-index";

type PreparedRiskIndexAtGlanceProps = {
  prepared: PreparedRiskIndexResult;
  organizationalRiskIndex: number;
};

/**
 * Executive-altitude read of the same prepared index data — no second scoring path.
 */
export function PreparedRiskIndexAtGlance({
  prepared,
  organizationalRiskIndex,
}: PreparedRiskIndexAtGlanceProps) {
  const top = [...prepared.subcategories]
    .sort((a, b) => b.weightedContribution - a.weightedContribution || a.label.localeCompare(b.label))
    .slice(0, 3);

  return (
    <Card className="overflow-hidden border-[var(--border-strong)] shadow-[var(--shadow-sm)]">
      <CardHeader className="border-b border-[var(--border)] bg-[var(--surface-muted)]/40 pb-3">
        <CardTitle className="text-base">Prepared index at a glance</CardTitle>
        <CardDescription>
          Portfolio index {organizationalRiskIndex}/100 (weights v{prepared.weightsVersion}). Top
          modeled stress contributors below — open analyst altitude for full sub-score mechanics.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-4">
        <ul className="space-y-2 text-sm text-[var(--foreground-muted)]">
          {top.map((s) => (
            <li key={s.id} className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-medium text-[var(--foreground)]">{s.label}</span>
              <span className="tabular-nums text-[var(--foreground-subtle)]">
                contribution {s.weightedContribution.toFixed(1)} · weight {(s.weight * 100).toFixed(0)}%
              </span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
