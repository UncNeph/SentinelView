import Link from "next/link";
import type { ReactNode } from "react";

import { ProfilingProgress } from "@/components/profiling/profiling-progress";
import {
  getProfilingStepIndex,
  getStepDefinition,
} from "@/lib/profiling/steps";
import { profilingStepIntro } from "@/lib/profiling/option-copy";

import type { ProfilingStepId } from "@/types/operational-profile";

type ProfilingShellProps = {
  stepId: ProfilingStepId;
  backHref: string | null;
  children: ReactNode;
};

export function ProfilingShell({
  stepId,
  backHref,
  children,
}: ProfilingShellProps) {
  const def = getStepDefinition(stepId);
  const idx = getProfilingStepIndex(stepId);

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-[var(--background)]">
      <header className="border-b border-[var(--border)] bg-[var(--surface)]/95 px-4 py-5 shadow-[var(--shadow-xs)] backdrop-blur-[8px] transition-[border-color,background-color] duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)] sm:px-6">
        <div className="mx-auto flex max-w-[var(--content-max)] flex-col gap-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 max-w-3xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
                SentinelView · Operational profiling
              </p>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--foreground)] md:text-[1.65rem] md:leading-snug">
                {def.title}
              </h1>
              <p className="mt-3 max-w-2xl text-[0.9375rem] leading-[1.65] text-[var(--foreground-muted)]">
                {def.description}
              </p>
              <p className="mt-4 border-l-2 border-[var(--border-strong)] pl-4 text-[0.8125rem] leading-relaxed text-[var(--foreground-subtle)]">
                {profilingStepIntro[stepId]}
              </p>
            </div>
            {backHref ? (
              <Link
                href={backHref}
                className="shrink-0 text-sm font-medium text-[var(--foreground-muted)] transition-colors duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)] hover:text-[var(--foreground)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
              >
                ← Back
              </Link>
            ) : null}
          </div>
          <ProfilingProgress currentIndex={idx} />
        </div>
      </header>
      <div className="flex flex-1 justify-center px-4 py-8 sm:px-6 sm:py-10 md:py-12">
        <div className="w-full max-w-3xl">{children}</div>
      </div>
    </div>
  );
}
