import Link from "next/link";

import { MarketingShell } from "@/components/layout/marketing-shell";

export default function HomePage() {
  return (
    <MarketingShell>
      <main className="mx-auto flex w-full max-w-[var(--content-max)] flex-1 flex-col gap-12 px-4 py-12 sm:gap-14 sm:px-6 sm:py-16 md:py-20">
        <section className="max-w-2xl space-y-6 sm:space-y-7">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
            Scenario-based operational modeling
          </p>
          <h1 className="text-[1.85rem] font-semibold leading-[1.15] tracking-tight text-[var(--foreground)] sm:text-4xl sm:leading-[1.12] md:text-[2.75rem]">
            Stress-test how operational weaknesses cascade under documented scenarios.
          </h1>
          <p className="text-[0.9375rem] leading-[1.65] text-[var(--foreground-muted)] sm:text-lg sm:leading-relaxed">
            SentinelView gives leadership teams deterministic, explainable views of
            structural exposure and coordination strain — from the graph and templates
            you maintain, not from live telemetry or autonomous detection.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/register"
              className="inline-flex items-center justify-center rounded-md bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-[var(--accent-foreground)] shadow-[var(--shadow-xs)] transition-[background-color,box-shadow] duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)] hover:bg-[var(--accent-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] active:bg-[#172554]"
            >
              Start onboarding
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-md border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium text-[var(--foreground)] shadow-[var(--shadow-xs)] transition-[border-color,background-color] duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)] hover:border-[var(--border)] hover:bg-[var(--surface-muted)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] active:bg-[var(--muted)]"
            >
              Sign in
            </Link>
          </div>
        </section>
        <section className="grid gap-8 border-t border-[var(--border)] pt-10 sm:grid-cols-3 sm:gap-6 sm:pt-12">
          {[
            {
              title: "Organizational context",
              body: "Ground the model in how work actually flows — people, systems, vendors, and dependencies you choose to represent.",
            },
            {
              title: "Scenario-based reasoning",
              body: "Walk escalation paths and modeled strain so trade-offs stay explicit and reviewable.",
            },
            {
              title: "Remediation focus",
              body: "Rank stabilizing moves that reduce modeled disruption — ordering support, not a guarantee of outcomes.",
            },
          ].map((item) => (
            <div key={item.title} className="space-y-2.5">
              <h2 className="text-base font-semibold tracking-tight text-[var(--foreground)]">
                {item.title}
              </h2>
              <p className="text-[0.9375rem] leading-relaxed text-[var(--foreground-muted)]">
                {item.body}
              </p>
            </div>
          ))}
        </section>
      </main>
    </MarketingShell>
  );
}
