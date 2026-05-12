import type { ReactNode } from "react";

import { cn } from "@/lib/utils/cn";

type EmptyStateProps = {
  title: string;
  description: ReactNode;
  /** Optional action (link, button) */
  action?: ReactNode;
  className?: string;
};

/**
 * Calm, editorial empty state — no illustration noise.
 */
export function EmptyState({ title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] px-6 py-10 text-center shadow-[var(--shadow-sm)] sm:px-10 sm:py-12",
        className,
      )}
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
        Status
      </p>
      <h2 className="mt-3 text-lg font-semibold tracking-tight text-[var(--foreground)] sm:text-xl">
        {title}
      </h2>
      <div className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[var(--foreground-muted)]">
        {description}
      </div>
      {action ? <div className="mt-8 flex justify-center">{action}</div> : null}
    </div>
  );
}
