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
import { buildStrategicPlanningWorkspace } from "@/services/strategic-planning";

export const metadata: Metadata = {
  title: "Strategic planning",
};

export default async function StrategicPlanningPage() {
  const ctx = await getSessionContext();

  if (!ctx.organization) {
    redirect("/onboarding");
  }

  const workspace = await buildStrategicPlanningWorkspace(ctx.organization.id);

  if (!workspace) {
    return (
      <div className="sv-page-stack">
        <PageIntro eyebrow="Planning" title="Strategic planning workspace">
          <p>
            Explore bounded what-if adjustments to the modeled graph, rerun the deterministic
            scenario suite, and compare blast, strain, and portfolio scores side by side.
          </p>
        </PageIntro>
        <EmptyState
          title="Workspace unavailable"
          description="Load your organizational graph to enable planning reruns."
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
      <PageIntro eyebrow="Planning" title="Strategic planning workspace">
        <p>
          Credible stabilization planning: each documented graph adjustment reruns the full
          deterministic scenario suite — structured sensitivity analysis, not autonomous agents
          or forecasts of incident reduction.
        </p>
      </PageIntro>

      <Card className="border-amber-500/25 bg-amber-500/[0.04]">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Read first</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-[var(--foreground-muted)]">
          {workspace.disclaimers.map((d, i) => (
            <p key={i}>{d}</p>
          ))}
          <p className="text-xs text-[var(--foreground-subtle)]">{workspace.methodologyNote}</p>
          <a href="/api/strategic-planning/workspace" className="sv-text-link text-sm font-medium">
            Download workspace JSON
          </a>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Baseline modeled posture</CardTitle>
          <CardDescription>Current graph revision before any planning edit.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
              Portfolio index
            </p>
            <p className="mt-1 text-xl font-semibold tabular-nums text-[var(--foreground)]">
              {workspace.baseline.organizationalRiskIndex}
              <span className="text-sm font-normal text-[var(--foreground-muted)]"> /100</span>
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
              Prepared overall
            </p>
            <p className="mt-1 text-xl font-semibold tabular-nums text-[var(--foreground)]">
              {workspace.baseline.preparedRiskOverall}
              <span className="text-sm font-normal text-[var(--foreground-muted)]"> /100</span>
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
              Suite / blast / strain
            </p>
            <p className="mt-1 text-[var(--foreground)]">
              {workspace.baseline.scenarioRunCount} runs · mean blast{" "}
              {workspace.baseline.meanBlastRadius ?? "—"} · mean strain{" "}
              {workspace.baseline.meanStrainIndex ?? "—"}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
              Exposure flags
            </p>
            <p className="mt-1 text-[var(--foreground)]">
              Privileged risk: {workspace.baseline.privilegedAccessRisk} · vendor concentration:{" "}
              {workspace.baseline.highVendorConcentration ? "high" : "not high"} · hubs{" "}
              {workspace.baseline.dependencyHubCount}
            </p>
          </div>
        </CardContent>
      </Card>

      <section className="space-y-8">
        <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
          What-if comparisons (suite rerun per hypothesis)
        </h2>
        {workspace.hypotheses.map((h) => (
          <Card key={h.hypothesis.id} className="overflow-hidden shadow-[var(--shadow-md)]">
            <CardHeader className="border-b border-[var(--border)] bg-[var(--surface-muted)]/50">
              <CardTitle className="text-lg">{h.hypothesis.title}</CardTitle>
              <CardDescription className="text-[var(--foreground)]">{h.hypothesis.question}</CardDescription>
              <p className="mt-2 text-sm leading-relaxed text-[var(--foreground-muted)]">
                {h.hypothesis.operationalIntent}
              </p>
            </CardHeader>
            <CardContent className="space-y-8 pt-8">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
                  Modeled edit log
                </h3>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[var(--foreground-muted)]">
                  {h.modeledChanges.map((m, i) => (
                    <li key={i}>
                      <span className="font-medium text-[var(--foreground)]">{m.aspect}:</span>{" "}
                      {m.detail}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
                    Portfolio deltas
                  </h3>
                  <dl className="mt-3 space-y-2 text-sm">
                    <div className="flex justify-between gap-4">
                      <dt className="text-[var(--foreground-muted)]">Organizational risk index</dt>
                      <dd className="tabular-nums text-[var(--foreground)]">
                        {h.portfolio.organizationalRiskIndex.baseline} →{" "}
                        {h.portfolio.organizationalRiskIndex.planned}
                        <span
                          className={
                            h.portfolio.organizationalRiskIndex.delta <= 0
                              ? " ml-2 text-emerald-700 dark:text-emerald-300"
                              : " ml-2 text-amber-800 dark:text-amber-200"
                          }
                        >
                          ({h.portfolio.organizationalRiskIndex.delta >= 0 ? "+" : ""}
                          {h.portfolio.organizationalRiskIndex.delta})
                        </span>
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[var(--foreground-muted)]">Prepared overall</dt>
                      <dd className="tabular-nums text-[var(--foreground)]">
                        {h.portfolio.preparedRiskOverall.baseline} → {h.portfolio.preparedRiskOverall.planned}
                        <span className="ml-2 text-[var(--foreground-subtle)]">
                          ({h.portfolio.preparedRiskOverall.delta >= 0 ? "+" : ""}
                          {h.portfolio.preparedRiskOverall.delta})
                        </span>
                      </dd>
                    </div>
                  </dl>
                  {h.portfolio.subcategoryMoves.length > 0 ? (
                    <ul className="mt-4 space-y-1 text-xs text-[var(--foreground-muted)]">
                      {h.portfolio.subcategoryMoves.map((s) => (
                        <li key={s.id}>
                          {s.label}: {s.baselineRaw} → {s.plannedRaw} ({s.delta >= 0 ? "+" : ""}
                          {s.delta})
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-4 text-xs text-[var(--foreground-subtle)]">
                      No raw sub-score moves detected for this edit — impacts may appear only in
                      simulations or applicability gates.
                    </p>
                  )}
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
                    Modeled remediation pathway (rank titles)
                  </h3>
                  <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                    <div>
                      <p className="text-[11px] font-semibold uppercase text-[var(--foreground-subtle)]">
                        Baseline
                      </p>
                      <ol className="mt-2 list-decimal space-y-1 pl-5 text-[var(--foreground-muted)]">
                        {h.remediationPathways.baselineTopTitles.map((t) => (
                          <li key={t}>{t}</li>
                        ))}
                      </ol>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase text-[var(--foreground-subtle)]">
                        Planned graph
                      </p>
                      <ol className="mt-2 list-decimal space-y-1 pl-5 text-[var(--foreground-muted)]">
                        {h.remediationPathways.plannedTopTitles.map((t) => (
                          <li key={t}>{t}</li>
                        ))}
                      </ol>
                    </div>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-[var(--foreground-subtle)]">
                    {h.remediationPathways.note}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
                  Scenario comparison (blast / strain)
                </h3>
                <div className="mt-3 overflow-x-auto rounded-[var(--radius-card)] border border-[var(--border)]">
                  <table className="w-full min-w-[36rem] border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-[var(--border)] bg-[var(--surface-muted)]/60 text-left">
                        <th className="px-4 py-3 font-semibold text-[var(--foreground)]">Scenario</th>
                        <th className="px-4 py-3 text-right font-semibold text-[var(--foreground)]">Blast Δ</th>
                        <th className="px-4 py-3 text-right font-semibold text-[var(--foreground)]">Strain Δ</th>
                        <th className="min-w-[14rem] px-4 py-3 font-semibold text-[var(--foreground)]">Readout</th>
                      </tr>
                    </thead>
                    <tbody>
                      {h.scenarioComparisons.map((row) => (
                        <tr key={row.scenarioId} className="border-b border-[var(--border)] last:border-b-0">
                          <td className="px-4 py-3 font-medium text-[var(--foreground)]">{row.title}</td>
                          <td className="px-4 py-3 text-right tabular-nums text-[var(--foreground-muted)]">
                            {row.blastDelta === null ? "—" : `${row.blastDelta >= 0 ? "+" : ""}${row.blastDelta}`}
                          </td>
                          <td className="px-4 py-3 text-right tabular-nums text-[var(--foreground-muted)]">
                            {row.strainDelta === null
                              ? "—"
                              : `${row.strainDelta >= 0 ? "+" : ""}${row.strainDelta}`}
                          </td>
                          <td className="px-4 py-3 text-xs leading-relaxed text-[var(--foreground-muted)]">
                            {row.explainLine}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  );
}
