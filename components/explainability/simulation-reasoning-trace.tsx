"use client";

import type { ReactNode } from "react";

import type { ScenarioExecutionTrace } from "@/types/scenario-framework";

type SimulationReasoningTraceProps = {
  trace: ScenarioExecutionTrace | undefined;
};

function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section>
      <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
        {title}
      </h4>
      <div className="mt-3 space-y-2 text-sm leading-relaxed text-[var(--foreground-muted)]">{children}</div>
    </section>
  );
}

/**
 * Template-authored execution trace — deterministic scenario reasoning, not generative AI.
 */
export function SimulationReasoningTrace({ trace }: SimulationReasoningTraceProps) {
  if (!trace) {
    return (
      <p className="text-sm text-[var(--foreground-muted)]">
        No structured execution trace was attached to this result — re-run the suite after upgrading the
        simulation engine if this persists.
      </p>
    );
  }

  return (
    <div className="space-y-8">
      <Section title="Trigger & origin">
        <p className="text-[var(--foreground)]">{trace.triggerSummary}</p>
        {trace.originExplained.length > 0 ? (
          <ul className="mt-2 space-y-2">
            {trace.originExplained.map((line) => (
              <li key={line} className="flex gap-2">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--foreground-subtle)]" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </Section>

      <Section title="Propagation summary">
        <p className="text-[var(--foreground)]">{trace.propagationSummary}</p>
        {trace.propagationAuthoringNotes && trace.propagationAuthoringNotes.length > 0 ? (
          <ul className="mt-3 space-y-2 text-xs text-[var(--foreground-muted)]">
            {trace.propagationAuthoringNotes.map((n) => (
              <li key={n} className="flex gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[var(--foreground-subtle)]/70" />
                <span>{n}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </Section>

      {trace.amplificationAuthoring && trace.amplificationAuthoring.length > 0 ? (
        <Section title="Dependency amplification (authoring)">
          <ul className="space-y-2">
            {trace.amplificationAuthoring.map((a) => (
              <li key={a.id} className="rounded-md border border-[var(--border)] bg-amber-500/[0.06] px-3 py-2">
                <p className="text-xs font-medium text-[var(--foreground)]">
                  {a.family} · emphasis {a.emphasis}
                </p>
                <p className="mt-1 text-sm text-[var(--foreground-muted)]">{a.executionNote}</p>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {trace.escalationConditionNotes.length > 0 ? (
        <Section title="Escalation conditions">
          <ul className="space-y-2">
            {trace.escalationConditionNotes.map((n) => (
              <li key={n} className="flex gap-2">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--foreground-subtle)]" />
                <span>{n}</span>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <Section title="Operational strain lenses">
        <p>
          {trace.strainCategories.length > 0
            ? trace.strainCategories.join(" · ")
            : "No strain category tags on this template trace."}
        </p>
      </Section>

      {trace.resilienceApplied.length > 0 ? (
        <Section title="Resilience offsets applied">
          <ul className="space-y-2">
            {trace.resilienceApplied.map((r) => (
              <li key={r} className="flex gap-2">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-emerald-600/55" />
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {trace.blastWeightingNotes.length > 0 ? (
        <Section title="Blast weighting notes">
          <ul className="space-y-2">
            {trace.blastWeightingNotes.map((n) => (
              <li key={n} className="flex gap-2">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--foreground-subtle)]" />
                <span>{n}</span>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {trace.scoringHookSnapshots && trace.scoringHookSnapshots.length > 0 ? (
        <Section title="Scoring hook snapshots">
          <ul className="space-y-3">
            {trace.scoringHookSnapshots.map((s) => (
              <li
                key={`${s.hookId}-${s.kind}`}
                className="rounded-md border border-[var(--border)] bg-[var(--surface-muted)]/60 px-3 py-2"
              >
                <p className="font-mono text-[10px] text-[var(--foreground-subtle)]">
                  {s.hookId} · {s.kind}
                </p>
                <p className="mt-1 text-xs tabular-nums text-[var(--foreground)]">Value {s.value}</p>
                <p className="mt-1 text-sm text-[var(--foreground-muted)]">{s.rationale}</p>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {trace.recoveryPathwaySummaries.length > 0 ? (
        <Section title="Recovery pathways">
          <ul className="space-y-2">
            {trace.recoveryPathwaySummaries.map((r) => (
              <li key={r} className="flex gap-2">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--foreground-subtle)]" />
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {trace.mitigationThemes.length > 0 ? (
        <Section title="Mitigation themes">
          <ul className="space-y-2">
            {trace.mitigationThemes.map((m) => (
              <li key={m} className="flex gap-2">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--foreground-subtle)]" />
                <span>{m}</span>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <Section title="Leadership framing (template)">
        <p className="text-[var(--foreground)]">{trace.leadershipFraming.headline}</p>
        <p className="mt-2">{trace.leadershipFraming.closing}</p>
      </Section>
    </div>
  );
}
