import type { Metadata } from "next";
import Link from "next/link";

import { PageIntro } from "@/components/layout/page-intro";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  getPrimaryScenarioTitle,
  SCENARIO_PRESET_PACKS,
} from "@/services/scenario-presets";

export const metadata: Metadata = {
  title: "Scenario presets",
};

export default function ScenarioPresetsPage() {
  return (
    <div className="sv-page-stack">
      <PageIntro eyebrow="Simulations" title="Scenario preset library">
        <p>
          Reusable, deterministic disruption narratives for demos and onboarding — each pack states
          profile assumptions, dependency shapes, resilience posture, propagation expectations, and
          representative observations. All map to existing simulation templates (no random
          generation).
        </p>
      </PageIntro>

      <p className="text-sm text-[var(--foreground-muted)]">
        <Link href="/dashboard/simulations" className="sv-text-link font-medium">
          ← Simulations workspace
        </Link>
        {" · "}
        <Link
          href="/dashboard/simulations/guided"
          className="sv-text-link font-medium"
        >
          Guided briefing
        </Link>
      </p>

      <div className="grid gap-6 lg:grid-cols-2">
        {SCENARIO_PRESET_PACKS.map((pack) => {
          const primaryTitle = getPrimaryScenarioTitle(pack.primaryScenarioTemplateId);
          const guidedHref = `/dashboard/simulations/guided?scenario=${pack.primaryScenarioTemplateId}`;

          return (
            <Card key={pack.id} className="flex flex-col border-[var(--border)] shadow-[var(--shadow-xs)]">
              <CardHeader className="space-y-2">
                <CardTitle className="text-lg font-semibold leading-snug">{pack.title}</CardTitle>
                <CardDescription className="text-sm leading-relaxed text-[var(--foreground-muted)]">
                  {pack.intentLine}
                </CardDescription>
                <p className="text-xs text-[var(--foreground-subtle)]">
                  Primary template:{" "}
                  <span className="font-medium text-[var(--foreground-muted)]">{primaryTitle}</span>
                  <span className="text-[var(--foreground-subtle)]"> ({pack.primaryScenarioTemplateId})</span>
                </p>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col gap-5 text-sm text-[var(--foreground-muted)]">
                <p className="leading-relaxed text-[var(--foreground)]">{pack.onboardingSummary}</p>

                <details className="group rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-muted)]/40 px-4 py-3">
                  <summary className="cursor-pointer text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
                    Pack detail
                  </summary>
                  <div className="mt-4 space-y-5 text-[13px] leading-relaxed">
                    <section>
                      <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
                        Organization profile
                      </h3>
                      <ul className="mt-2 list-disc space-y-1 pl-4">
                        {pack.organizationProfileAssumptions.map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ul>
                    </section>
                    <section>
                      <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
                        Dependency structures
                      </h3>
                      <ul className="mt-2 space-y-3">
                        {pack.dependencyStructures.map((d) => (
                          <li key={d.id}>
                            <span className="font-medium text-[var(--foreground)]">{d.label}.</span>{" "}
                            {d.description}
                            <ul className="mt-1 list-disc pl-4 text-[var(--foreground-muted)]">
                              {d.graphModelingHints.map((h) => (
                                <li key={h}>{h}</li>
                              ))}
                            </ul>
                          </li>
                        ))}
                      </ul>
                    </section>
                    <section>
                      <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
                        Operational context
                      </h3>
                      <p className="mt-2">{pack.operationalContext}</p>
                    </section>
                    <section>
                      <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
                        Resilience posture
                      </h3>
                      <ul className="mt-2 list-disc space-y-1 pl-4">
                        {pack.resiliencePostureAssumptions.map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ul>
                    </section>
                    <section>
                      <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
                        Propagation expectations
                      </h3>
                      <ul className="mt-2 list-disc space-y-1 pl-4">
                        {pack.propagationExpectations.map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ul>
                    </section>
                    <section>
                      <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
                        Operational observations
                      </h3>
                      <ul className="mt-2 space-y-2">
                        {pack.operationalObservations.map((o) => (
                          <li key={o.id}>
                            <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--foreground-subtle)]">
                              {o.category}
                            </span>
                            <p className="mt-0.5 text-[var(--foreground)]">{o.statement}</p>
                          </li>
                        ))}
                      </ul>
                    </section>
                    <section>
                      <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
                        Graph readiness
                      </h3>
                      <ul className="mt-2 list-disc space-y-1 pl-4">
                        {pack.graphReadinessChecklist.map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ul>
                    </section>
                    {pack.companionScenarioTemplateIds.length > 0 ? (
                      <section>
                        <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
                          Companion templates
                        </h3>
                        <p className="mt-2 text-[var(--foreground-muted)]">
                          {pack.companionScenarioTemplateIds
                            .map((id) => `${getPrimaryScenarioTitle(id)} (${id})`)
                            .join(" · ")}
                        </p>
                      </section>
                    ) : null}
                  </div>
                </details>

                <div className="mt-auto pt-1">
                  <Link
                    href={guidedHref}
                    className="sv-text-link text-sm font-medium"
                  >
                    Open in guided briefing →
                  </Link>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
