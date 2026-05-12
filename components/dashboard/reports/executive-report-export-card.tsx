"use client";

import { ProgressiveDisclosure } from "@/components/layout/progressive-disclosure";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type ExecutiveReportExportCardProps = {
  postureSummary: string;
  resilienceNote: string;
  priorityThemes: readonly string[];
  suggestedMoves: readonly string[];
  scenarioCount: number;
  organizationalRiskIndex: number;
  previewLines: string;
  previewTruncated: boolean;
};

export function ExecutiveReportExportCard({
  postureSummary,
  resilienceNote,
  priorityThemes,
  suggestedMoves,
  scenarioCount,
  organizationalRiskIndex,
  previewLines,
  previewTruncated,
}: ExecutiveReportExportCardProps) {
  const scenarioLabel = `${scenarioCount} scenario${scenarioCount === 1 ? "" : "s"} modeled`;

  return (
    <Card className="overflow-hidden shadow-[var(--shadow-md)]">
      <CardHeader className="flex flex-col gap-6 border-b border-[var(--border)] bg-[var(--surface-muted)]/50 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle>Executive intelligence export</CardTitle>
          <CardDescription className="mt-2 max-w-xl">
            Markdown downloads cleanly into Notion, Google Docs, or your board pack
            toolchain. Regenerate anytime; content reflects the current graph and
            simulation run.
          </CardDescription>
        </div>
        <a
          href="/api/reports/executive"
          className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[var(--foreground)] px-5 py-2.5 text-sm font-medium text-[var(--surface)] shadow-[var(--shadow-sm)] transition-[opacity,box-shadow] duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)] hover:opacity-[0.92] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] active:opacity-[0.88]"
        >
          Download .md
        </a>
      </CardHeader>
      <CardContent className="space-y-6 pt-8">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
            Executive snapshot
          </p>
          <p className="mt-4 text-[0.9375rem] leading-relaxed text-[var(--foreground)]">
            {postureSummary}
          </p>
          <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--foreground-muted)]">
            <span>
              <span className="font-semibold text-[var(--foreground)]">{scenarioCount}</span>{" "}
              {scenarioLabel}
            </span>
            <span aria-hidden className="text-[var(--border-strong)]">
              ·
            </span>
            <span>
              Prepared risk index{" "}
              <span className="font-semibold tabular-nums text-[var(--foreground)]">
                {organizationalRiskIndex}
              </span>
              /100
            </span>
          </p>
        </div>

        <ProgressiveDisclosure
          title="Operational briefing detail"
          badge="Level 2"
          summary="Resilience note, top scenario themes, and suggested next moves — the same structure as the export narrative, without the raw file."
          learnMoreLabel="Show operational detail"
          showLessLabel="Hide operational detail"
          defaultOpen={false}
        >
          <div className="space-y-6 text-sm leading-relaxed text-[var(--foreground-muted)]">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
                Resilience
              </p>
              <p className="mt-2">{resilienceNote}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
                Priority themes
              </p>
              <ul className="mt-3 space-y-2">
                {priorityThemes.map((line) => (
                  <li key={line} className="flex gap-2">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--accent)]" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
                Suggested moves
              </p>
              <ul className="mt-3 space-y-2">
                {suggestedMoves.map((line) => (
                  <li key={line} className="flex gap-2">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--foreground-subtle)]" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </ProgressiveDisclosure>

        <ProgressiveDisclosure
          title="Markdown preview"
          badge="Level 3"
          summary={
            previewTruncated
              ? "Start of the generated file — technical detail for reviewers who want to see structure before download."
              : "Beginning of the generated Markdown file."
          }
          learnMoreLabel="Show file preview"
          showLessLabel="Hide file preview"
          defaultOpen={false}
          variant="muted"
        >
          <pre className="max-h-72 overflow-auto rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-muted)] p-4 text-left text-xs leading-relaxed text-[var(--foreground-muted)]">
            {previewLines}
            {previewTruncated ? "\n\n…" : ""}
          </pre>
        </ProgressiveDisclosure>
      </CardContent>
    </Card>
  );
}
