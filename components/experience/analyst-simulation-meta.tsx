"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { PresentationModeGate } from "@/components/presentation/presentation-mode-gate";

export type AnalystSimulationMetaProps = {
  runCount: number;
  skippedCount: number;
  categories: readonly string[];
};

export function AnalystSimulationMeta({
  runCount,
  skippedCount,
  categories,
}: AnalystSimulationMetaProps) {
  if (runCount === 0 && skippedCount === 0) return null;

  return (
    <PresentationModeGate mode="analyst">
      <Card className="border-dashed border-[var(--border-strong)] bg-[var(--surface-muted)]/25">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Simulation mechanics</CardTitle>
          <CardDescription>
            Deterministic templates against the same organizational graph — counts and coverage
            for analyst review.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-4 text-sm text-[var(--foreground-muted)]">
          <p>
            <span className="font-semibold text-[var(--foreground)]">{runCount}</span> completed
            runs
          </p>
          {skippedCount > 0 ? (
            <p>
              <span className="font-semibold text-[var(--foreground)]">{skippedCount}</span> skipped
              (insufficient context)
            </p>
          ) : null}
          {categories.length > 0 ? (
            <p className="min-w-[12rem]">
              Categories in view:{" "}
              <span className="text-[var(--foreground)]">{categories.join(", ")}</span>
            </p>
          ) : null}
        </CardContent>
      </Card>
    </PresentationModeGate>
  );
}
