import Link from "next/link";
import type { ReactNode } from "react";

type OnboardingShellProps = {
  children: ReactNode;
  stepLabel?: string;
};

export function OnboardingShell({
  children,
  stepLabel = "Organization setup",
}: OnboardingShellProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col bg-[var(--background)]">
      <header className="border-b border-[var(--border)] bg-[var(--surface)]/95 px-4 py-4 shadow-[var(--shadow-xs)] backdrop-blur-[8px] transition-[border-color,background-color] duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)] sm:px-6">
        <div className="mx-auto flex max-w-[var(--content-max)] flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
              SentinelView
            </p>
            <p className="mt-1 text-sm font-medium text-[var(--foreground-muted)]">
              {stepLabel}
            </p>
          </div>
          <Link
            href="/"
            className="shrink-0 text-sm font-medium text-[var(--foreground-muted)] transition-colors duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)] hover:text-[var(--foreground)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
          >
            Back to home
          </Link>
        </div>
      </header>
      <div className="flex flex-1 justify-center px-4 py-8 sm:px-6 sm:py-10 md:py-12">
        <div className="w-full max-w-xl">{children}</div>
      </div>
    </div>
  );
}
