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
import { buildBoardroomReport } from "@/services/boardroom-reporting";

export const metadata: Metadata = {
  title: "Boardroom briefing",
};

function SectionList({ items }: { items: readonly string[] }) {
  return (
    <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-[var(--foreground-muted)]">
      {items.map((t, i) => (
        <li key={i}>{t}</li>
      ))}
    </ul>
  );
}

export default async function BoardroomPage() {
  const ctx = await getSessionContext();

  if (!ctx.organization) {
    redirect("/onboarding");
  }

  const orgName = ctx.organization.name?.trim() || "Organization";
  const report = await buildBoardroomReport({
    organizationId: ctx.organization.id,
    organizationName: orgName,
  });

  if (!report) {
    return (
      <div className="sv-page-stack">
        <PageIntro eyebrow="Reports" title="Boardroom briefing">
          <p>
            Executive layouts for operational resilience posture, concentration, trajectory,
            disruption readouts, stabilization priorities, recovery confidence, propagation
            overview, journey context, and remediation reporting — steady tone, no SOC mimicry.
          </p>
        </PageIntro>
        <EmptyState
          title="Briefing unavailable"
          description="Ensure your organizational graph and simulations load, then return to this workspace."
          action={
            <Link href="/dashboard/risk" className="sv-text-link">
              Open the risk graph
            </Link>
          }
        />
      </div>
    );
  }

  const { payload } = report;

  return (
    <div className="sv-page-stack">
      <PageIntro eyebrow="Reports" title="Boardroom briefing">
        <p>
          Strategic operational resilience readout for leadership discussion — composed from the
          same deterministic engines as the rest of SentinelView, with restrained professional
          framing, concise sections, and no implied forecast of incidents or losses.
        </p>
      </PageIntro>

      <div className="flex flex-wrap gap-3">
        <a
          href="/api/reports/boardroom"
          className="inline-flex rounded-lg border border-transparent bg-[var(--foreground)] px-5 py-2.5 text-sm font-medium text-[var(--surface)] shadow-[var(--shadow-xs)] transition-[opacity] duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)] hover:opacity-[0.92] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
        >
          Download briefing (.md)
        </a>
        <Link
          href="/dashboard/reports"
          className="inline-flex items-center rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-2.5 text-sm font-medium text-[var(--foreground)] shadow-[var(--shadow-xs)] transition-[border-color,color] duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)] hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
        >
          Executive export (legacy)
        </Link>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Posture snapshot</CardTitle>
            <CardDescription>Opening read for the session.</CardDescription>
          </CardHeader>
          <CardContent>
            <SectionList items={payload.postureSnapshot} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Structural concentration</CardTitle>
            <CardDescription>Where load concentrates in the model.</CardDescription>
          </CardHeader>
          <CardContent>
            <SectionList items={payload.structuralConcentration} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Resilience trajectory</CardTitle>
          <CardDescription>Self-history and internal banding when available.</CardDescription>
        </CardHeader>
        <CardContent>
          <SectionList items={payload.resilienceTrajectory} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Modeled disruption exposure</CardTitle>
          <CardDescription>Aggregate suite read plus headline scan.</CardDescription>
        </CardHeader>
        <CardContent>
          <SectionList items={payload.modeledDisruptionExposure} />
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Stabilization priorities</CardTitle>
            <CardDescription>From deterministic remediation ranking.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {payload.stabilizationPriorities.slice(0, 6).map((s) => (
              <div
                key={s.rank}
                className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-muted)]/40 px-4 py-3"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
                  Priority {s.rank}
                </p>
                <p className="mt-1 font-medium text-[var(--foreground)]">{s.title}</p>
                <p className="mt-2 text-sm text-[var(--foreground-muted)]">{s.line}</p>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Recovery confidence</CardTitle>
            <CardDescription>Restore sequencing signal in the portfolio.</CardDescription>
          </CardHeader>
          <CardContent>
            <SectionList items={payload.recoveryConfidence} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Propagation overview</CardTitle>
          <CardDescription>Ring-style read from the visualization payload (tabular).</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[28rem] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface-muted)]/60">
                <th className="px-3 py-2 font-semibold">Stage</th>
                <th className="px-3 py-2 text-right font-semibold">Depth</th>
                <th className="px-3 py-2 text-right font-semibold">Nodes</th>
                <th className="px-3 py-2 text-right font-semibold">Hint</th>
              </tr>
            </thead>
            <tbody>
              {payload.propagationOverview.map((r) => (
                <tr key={`${r.depth}-${r.title}`} className="border-b border-[var(--border)]">
                  <td className="px-3 py-2 text-[var(--foreground)]">{r.title}</td>
                  <td className="px-3 py-2 text-right tabular-nums text-[var(--foreground-muted)]">
                    {r.depth}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums text-[var(--foreground-muted)]">
                    {r.nodeCount}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums text-[var(--foreground-muted)]">
                    {r.fragilityHint}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-6 space-y-3 border-t border-[var(--border)] pt-6">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
              Fragility hint by stage (0–100, slice-relative)
            </p>
            {payload.propagationOverview.map((r) => (
              <div key={`bar-${r.depth}-${r.title}`}>
                <div className="flex justify-between text-xs text-[var(--foreground-muted)]">
                  <span>{r.title}</span>
                  <span className="tabular-nums">{r.fragilityHint}</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-[var(--surface-muted)]">
                  <div
                    className="h-full rounded-full bg-[var(--foreground)]/45"
                    style={{ width: `${Math.min(100, r.fragilityHint)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Resilience journey summary</CardTitle>
            <CardDescription>Phase context for the same review arc.</CardDescription>
          </CardHeader>
          <CardContent>
            <SectionList items={payload.resilienceJourneySummary} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Strategic recommendations</CardTitle>
            <CardDescription>Leadership orientation lines.</CardDescription>
          </CardHeader>
          <CardContent>
            <SectionList items={payload.strategicRecommendations} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Remediation prioritization reporting</CardTitle>
          <CardDescription>Methodology and ranked narrative from the prioritization bundle.</CardDescription>
        </CardHeader>
        <CardContent>
          <SectionList items={payload.remediationPrioritizationLines} />
        </CardContent>
      </Card>
    </div>
  );
}
