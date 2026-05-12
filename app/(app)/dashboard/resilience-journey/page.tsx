import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { ResilienceJourneyMaturityViz } from "@/components/resilience-journey/resilience-journey-maturity-viz";
import { EmptyState } from "@/components/layout/empty-state";
import { PageIntro } from "@/components/layout/page-intro";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getSessionContext } from "@/lib/auth/session-context";
import { buildResilienceJourneyFramework } from "@/services/resilience-journey";

export const metadata: Metadata = {
  title: "Resilience journey",
};

export default async function ResilienceJourneyPage() {
  const ctx = await getSessionContext();

  if (!ctx.organization) {
    redirect("/onboarding");
  }

  const journey = await buildResilienceJourneyFramework(ctx.organization.id);

  if (!journey) {
    return (
      <div className="sv-page-stack">
        <PageIntro eyebrow="Resilience" title="Operational resilience journey">
          <p>
            Chart operating posture over time — milestones, stabilization pathways, concentration and
            recovery signals, and improvement themes tied to the same deterministic model as the rest
            of SentinelView (not a synthetic maturity score).
          </p>
        </PageIntro>
        <EmptyState
          title="Journey unavailable"
          description="Build your organizational graph and run simulations to populate journey signals."
          action={
            <Link href="/dashboard/risk" className="sv-text-link">
              Open the risk graph
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="sv-page-stack">
      <PageIntro eyebrow="Resilience" title="Operational resilience journey">
        <p>
          Understand where you operate today, what the model reads as structurally strained, how posture can move
          over time with captures and compares, and which stabilization sequences align with the
          portfolio — without synthetic “AI maturity” scoring.
        </p>
      </PageIntro>

      <ResilienceJourneyMaturityViz framework={journey} />

      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Milestones</CardTitle>
            <CardDescription>Checkpoints derived from graph, PRI sub-scores, and suite runs.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {journey.milestones.map((m) => (
              <div
                key={m.id}
                className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-muted)]/40 px-4 py-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-[var(--foreground)]">{m.title}</p>
                  <span
                    className={
                      m.achieved
                        ? "shrink-0 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-800 dark:text-emerald-200"
                        : "shrink-0 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-900 dark:text-amber-100"
                    }
                  >
                    {m.achieved ? "Met" : "Open"}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[var(--foreground-muted)]">{m.rationale}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recovery confidence progression</CardTitle>
            <CardDescription>Prepared index recovery gap and cross-dimension checks.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-[var(--foreground)]">
              Raw gap:{" "}
              <span className="font-semibold tabular-nums">{journey.recoveryConfidence.rawScore}</span>
              /100 · Band:{" "}
              <span className="font-medium uppercase">{journey.recoveryConfidence.band}</span>
            </p>
            <ul className="space-y-2 text-sm text-[var(--foreground-muted)]">
              {journey.recoveryConfidence.waypoints.map((w) => (
                <li key={w.label} className="flex gap-2">
                  <span className="text-[var(--foreground)]">{w.satisfied ? "✓" : "○"}</span>
                  <span>
                    <span className="font-medium text-[var(--foreground)]">{w.label}</span> — {w.detail}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Concentration reduction journey</CardTitle>
          <CardDescription>Waypoints from exposure geometry and dependency concentration.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          {journey.concentrationJourney.map((w) => (
            <div
              key={w.order}
              className="rounded-[var(--radius-card)] border border-[var(--border)] p-4 text-sm"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
                Waypoint {w.order} · {w.posture.replace(/_/g, " ")}
              </p>
              <p className="mt-2 font-medium text-[var(--foreground)]">{w.label}</p>
              <p className="mt-1 text-[var(--foreground-muted)]">
                {w.metric}: <span className="tabular-nums text-[var(--foreground)]">{w.valueDisplay}</span>
              </p>
            </div>
          ))}
        </CardContent>
      </Card>

      <section className="space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
          Stabilization pathways
        </h2>
        <div className="grid gap-4 lg:grid-cols-3">
          {journey.stabilizationPathways.map((p) => (
            <Card key={p.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{p.title}</CardTitle>
                <CardDescription className="capitalize">Readiness: {p.readiness.replace(/_/g, " ")}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-[var(--foreground-muted)]">
                <p>{p.operationalFraming}</p>
                <ol className="list-decimal space-y-2 pl-5">
                  {p.steps.map((s) => (
                    <li key={s.order}>
                      <span className="text-[var(--foreground)]">{s.action}</span>
                      <span className="mt-1 block text-xs text-[var(--foreground-subtle)]">{s.sourceRef}</span>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Resilience trend interpretation</CardTitle>
          <CardDescription>
            From organizational memory captures when two or more ordered snapshots exist.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm leading-relaxed text-[var(--foreground-muted)]">
          {journey.trend.summaryLines.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
          {journey.trend.indexImprovedSteps !== null ? (
            <p className="text-xs text-[var(--foreground-subtle)]">
              Pairwise index easings: {journey.trend.indexImprovedSteps} · regressions:{" "}
              {journey.trend.indexRegressedSteps} · window captures: {journey.trend.windowCaptureCount}
            </p>
          ) : null}
        </CardContent>
      </Card>

      <section className="space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
          Operational improvement pathways
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {journey.improvementPathways.map((p) => (
            <Card key={p.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">
                  #{p.priorityRank} {p.title}
                </CardTitle>
                <CardDescription>
                  Linked dimensions: {p.relatedSubcategories.join(", ")}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="list-disc space-y-1.5 pl-5 text-sm text-[var(--foreground-muted)]">
                  {p.rationaleLines.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
          Strategic resilience narratives
        </h2>
        <div className="space-y-6">
          {journey.strategicNarratives.map((n) => (
            <Card key={n.id}>
              <CardHeader>
                <CardTitle className="text-lg">{n.headline}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm leading-relaxed text-[var(--foreground-muted)]">
                {n.paragraphs.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
                <p className="text-[11px] text-[var(--foreground-subtle)]">Sources: {n.sources.join(" · ")}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <Card className="border-dashed">
        <CardHeader>
          <CardTitle className="text-base">Methodology</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 text-sm text-[var(--foreground-muted)]">
          <p>{journey.methodologyNote}</p>
          <a
            href="/api/resilience-journey"
            className="sv-text-link w-fit text-sm font-medium"
          >
            Download journey JSON
          </a>
        </CardContent>
      </Card>
    </div>
  );
}
