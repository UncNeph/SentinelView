"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { PresentationModeGate } from "@/components/presentation/presentation-mode-gate";

export type AnalystOverviewExtensionProps = {
  propagationStageCount: number;
  scenarioRunCount: number;
  weightsVersion: string;
  graphNodeCount: number;
  graphEdgeCount: number;
};

export function AnalystOverviewExtension({
  propagationStageCount,
  scenarioRunCount,
  weightsVersion,
  graphNodeCount,
  graphEdgeCount,
}: AnalystOverviewExtensionProps) {
  return (
    <PresentationModeGate mode="analyst">
      <Card className="border-dashed border-[var(--border-strong)] bg-[var(--surface-muted)]/30 shadow-none">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Engine instrumentation</CardTitle>
          <CardDescription>
            Shared simulation and scoring outputs — this strip is analyst-altitude context only.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 text-sm text-[var(--foreground-muted)] sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
              Meridian stages
            </p>
            <p className="mt-1 tabular-nums text-[var(--foreground)]">{propagationStageCount}</p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
              Scenario runs
            </p>
            <p className="mt-1 tabular-nums text-[var(--foreground)]">{scenarioRunCount}</p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
              Graph scale
            </p>
            <p className="mt-1 text-[var(--foreground)]">
              {graphNodeCount} nodes · {graphEdgeCount} edges
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
              Prepared weights
            </p>
            <p className="mt-1 font-mono text-xs text-[var(--foreground)]">v{weightsVersion}</p>
          </div>
        </CardContent>
      </Card>
    </PresentationModeGate>
  );
}
