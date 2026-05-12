import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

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
import { buildOperationalBenchmarkingFramework } from "@/services/operational-benchmarking";

export const metadata: Metadata = {
  title: "Operational benchmarking",
};

export default async function OperationalBenchmarkingPage() {
  const ctx = await getSessionContext();

  if (!ctx.organization) {
    redirect("/onboarding");
  }

  const bm = await buildOperationalBenchmarkingFramework(ctx.organization.id);

  if (!bm) {
    return (
      <div className="sv-page-stack">
        <PageIntro eyebrow="Benchmarks" title="Operational benchmarking">
          <p>
            Compare your modeled posture to SentinelView internal bands and to your own
            organizational memory history — transparent, deterministic, no fabricated industry
            intelligence.
          </p>
        </PageIntro>
        <EmptyState
          title="Benchmarking unavailable"
          description="Load your graph and run simulations to populate propagation and suite aggregates."
          action={
            <Link href="/dashboard/risk" className="sv-text-link">
              Open the risk graph
            </Link>
          }
        />
      </div>
    );
  }

  const dist = bm.preparednessDistribution.counts;
  const distTotal = dist.low_raw + dist.mid_raw + dist.high_raw || 1;

  return (
    <div className="sv-page-stack">
      <PageIntro eyebrow="Benchmarks" title="Operational benchmarking">
        <p>
          Internal rubrics and self-history only: where concentration sits versus modeled ranges,
          how recovery confidence reads, how propagation depth bands compare, and how today&apos;s
          portfolio index relates to your own captures — not peers or sector stats.
        </p>
      </PageIntro>

      <Card className="border-[var(--border-strong)]">
        <CardHeader>
          <CardTitle>Methodology &amp; non-claims</CardTitle>
          <CardDescription>What this page is allowed to conclude.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-[var(--foreground-muted)]">
          <ul className="list-disc space-y-2 pl-5">
            {bm.methodology.map((m, i) => (
              <li key={i}>{m}</li>
            ))}
          </ul>
          <ul className="list-disc space-y-2 border-t border-[var(--border)] pt-4 pl-5 text-[var(--foreground-subtle)]">
            {bm.nonClaims.map((m, i) => (
              <li key={i}>{m}</li>
            ))}
          </ul>
          <a
            href="/api/operational-benchmarking/framework"
            className="inline-block font-medium text-[var(--accent)] hover:underline"
          >
            Download framework JSON
          </a>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Internal resilience band</CardTitle>
            <CardDescription>{bm.internalResilienceBand.thresholdReference}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p className="text-3xl font-semibold tabular-nums text-[var(--foreground)]">
              {bm.internalResilienceBand.organizationalRiskIndex}
              <span className="text-lg font-normal text-[var(--foreground-muted)]"> /100</span>
              <span className="ml-3 rounded-full border border-[var(--border-strong)] px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[var(--foreground)]">
                {bm.internalResilienceBand.band}
              </span>
            </p>
            <p className="leading-relaxed text-[var(--foreground-muted)]">
              {bm.internalResilienceBand.rationale}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Operational maturity grouping</CardTitle>
            <CardDescription>Same PRI rubric, sequencing-oriented labels.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-[var(--foreground-muted)]">
            <p className="text-lg font-semibold text-[var(--foreground)]">
              {bm.operationalMaturityGrouping.label}
            </p>
            <p>{bm.operationalMaturityGrouping.rationale}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Modeled posture tier</CardTitle>
            <CardDescription>Weighted contributor emphasis (internal).</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-[var(--foreground-muted)]">
            <p className="font-semibold text-[var(--foreground)]">{bm.modeledPostureTier.label}</p>
            <p>{bm.modeledPostureTier.rationale}</p>
            <p className="text-xs text-[var(--foreground-subtle)]">
              Dominant: {bm.modeledPostureTier.dominantSubcategories.join(", ")}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recovery confidence category</CardTitle>
            <CardDescription>Prepared index recovery gap dimension.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-[var(--foreground-muted)]">
            <p>
              <span className="font-semibold uppercase text-[var(--foreground)]">
                {bm.recoveryConfidence.band}
              </span>{" "}
              · raw {bm.recoveryConfidence.rawScore}/100 · contribution{" "}
              {bm.recoveryConfidence.weightedContribution.toFixed(1)}
            </p>
            <p>{bm.recoveryConfidence.rationale}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Propagation depth bands</CardTitle>
            <CardDescription>Graph prep vs scenario suite aggregate.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-[var(--foreground-muted)]">
            <div>
              <p className="font-medium text-[var(--foreground)]">Graph prep</p>
              <p>
                {bm.propagationDepth.label} — max hops {bm.propagationDepth.maxDependencyHops} (
                <span className="uppercase">{bm.propagationDepth.id}</span>)
              </p>
              <p className="mt-1">{bm.propagationDepth.rationale}</p>
            </div>
            <div className="border-t border-[var(--border)] pt-4">
              <p className="font-medium text-[var(--foreground)]">Scenario aggregate</p>
              <p>
                Band <span className="uppercase">{bm.scenarioDepthAggregate.band}</span>
                {bm.scenarioDepthAggregate.meanMaxDepth !== null
                  ? ` · mean max depth ${bm.scenarioDepthAggregate.meanMaxDepth} · max observed ${bm.scenarioDepthAggregate.maxObservedDepth}`
                  : ""}
              </p>
              <p className="mt-1">{bm.scenarioDepthAggregate.rationale}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Concentration exposure range</CardTitle>
            <CardDescription>Internal range from sub-scores and exposure flags.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-[var(--foreground-muted)]">
            <p className="text-lg font-semibold text-[var(--foreground)]">
              {bm.concentrationExposure.label}{" "}
              <span className="text-sm font-normal uppercase">({bm.concentrationExposure.id})</span>
            </p>
            <p>{bm.concentrationExposure.rationale}</p>
            <dl className="grid grid-cols-2 gap-2 text-xs text-[var(--foreground-subtle)]">
              <dt>Dependency raw</dt>
              <dd className="tabular-nums text-[var(--foreground)]">
                {bm.concentrationExposure.signals.dependencyConcentrationRaw}
              </dd>
              <dt>Vendor raw</dt>
              <dd className="tabular-nums text-[var(--foreground)]">
                {bm.concentrationExposure.signals.vendorRelianceRaw}
              </dd>
              <dt>High vendor conc.</dt>
              <dd>{String(bm.concentrationExposure.signals.highVendorConcentrationFlag)}</dd>
              <dt>Hub count</dt>
              <dd className="tabular-nums">{bm.concentrationExposure.signals.dependencyHubCount}</dd>
            </dl>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Preparedness distribution (modeled bins)</CardTitle>
          <CardDescription>
            Ten subcategory raw scores sorted into internal low / mid / high bins for this graph slice only.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex gap-2">
            {(["low_raw", "mid_raw", "high_raw"] as const).map((bin) => (
              <div key={bin} className="flex-1">
                <div className="mb-1 flex justify-between text-xs text-[var(--foreground-muted)]">
                  <span className="uppercase">{bin.replace(/_/g, " ")}</span>
                  <span className="tabular-nums font-medium text-[var(--foreground)]">
                    {dist[bin]}
                  </span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-[var(--surface-muted)]">
                  <div
                    className="h-full rounded-full bg-[var(--foreground)]/55"
                    style={{ width: `${(dist[bin] / distTotal) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <ul className="space-y-2 text-xs text-[var(--foreground-muted)]">
            {bm.preparednessDistribution.binDefinitions.map((b) => (
              <li key={b.bin}>
                <span className="font-semibold uppercase text-[var(--foreground-subtle)]">
                  {b.bin}
                </span>
                : {b.description}
              </li>
            ))}
          </ul>
          <div className="grid gap-2 sm:grid-cols-2">
            {bm.preparednessDistribution.perSubcategory.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between rounded border border-[var(--border)] px-3 py-2 text-xs"
              >
                <span className="text-[var(--foreground)]">{s.label}</span>
                <span className="tabular-nums text-[var(--foreground-muted)]">
                  {s.rawScore}{" "}
                  <span className="ml-2 uppercase text-[var(--foreground-subtle)]">{s.bin}</span>
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Resilience trend positioning</CardTitle>
          <CardDescription>Your organizational memory captures only.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-[var(--foreground-muted)]">
          {bm.trendPositioning.shareOfCapturesWherePriExceededCurrent === null ? (
            <p>{bm.trendPositioning.interpretation[0]}</p>
          ) : (
            <>
              <p className="text-2xl font-semibold tabular-nums text-[var(--foreground)]">
                {bm.trendPositioning.shareOfCapturesWherePriExceededCurrent}%
                <span className="ml-2 text-sm font-normal text-[var(--foreground-muted)]">
                  of captures had worse PRI than today
                </span>
              </p>
              {bm.trendPositioning.interpretation.map((line, i) => (
                <p key={i}>{line}</p>
              ))}
              <p className="text-xs text-[var(--foreground-subtle)]">
                Capture series (chronological PRI): {bm.trendPositioning.historicalPriSeries.join(" → ")}
              </p>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Assignment index</CardTitle>
          <CardDescription>Flat export of benchmark decisions and sources.</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface-muted)]/60">
                <th className="px-3 py-2 font-semibold">Metric</th>
                <th className="px-3 py-2 font-semibold">Value</th>
                <th className="px-3 py-2 font-semibold">Band / tier</th>
              </tr>
            </thead>
            <tbody>
              {bm.assignmentIndex.map((a) => (
                <tr key={a.metricKey} className="border-b border-[var(--border)]">
                  <td className="px-3 py-2 align-top text-[var(--foreground)]">{a.label}</td>
                  <td className="px-3 py-2 align-top text-[var(--foreground-muted)]">{String(a.value)}</td>
                  <td className="px-3 py-2 align-top text-[var(--foreground-muted)]">{a.bandOrTier}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
