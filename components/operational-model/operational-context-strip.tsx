"use client";

import Link from "next/link";

import { cn } from "@/lib/utils/cn";

import { useOperationalModelOptional } from "@/components/operational-model/operational-model-context";
import { usePresentationModeOptional } from "@/components/presentation/presentation-mode-context";

/**
 * Persistent, subtle indicator that the workspace is viewing one “lens” of the same model.
 */
export function OperationalContextStrip({ className }: { className?: string }) {
  const ctx = useOperationalModelOptional();
  const focus = ctx?.focus;
  const presentation = usePresentationModeOptional()?.mode;

  if (presentation === "present") return null;
  if (!focus) return null;

  return (
    <div
      className={cn(
        "border-b border-[var(--border)] bg-[var(--surface-muted)]/55 px-5 py-2.5 sm:px-8",
        "transition-[background-color,border-color] duration-[var(--motion-duration-slow)] ease-[var(--motion-ease-out)]",
        className,
      )}
      role="status"
      aria-live="polite"
    >
      <div className="mx-auto flex max-w-[var(--content-max)] flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="min-w-0 text-[0.8125rem] leading-snug text-[var(--foreground-muted)]">
          <span className="font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
            Model focus
          </span>{" "}
          <span className="text-[var(--border-strong)]">·</span>{" "}
          <span className="font-medium text-[var(--foreground)]">{focus.title}</span>
          <span className="text-[var(--foreground-subtle)]"> · </span>
          <span className="tabular-nums text-[var(--foreground)]">Blast {focus.blastRadius}/100</span>
          <span className="text-[var(--foreground-subtle)]"> · </span>
          <span className="capitalize">{focus.category}</span>
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/dashboard/simulations" className="sv-text-link text-[0.8125rem]">
            Scenario narrative
          </Link>
          <button
            type="button"
            onClick={() => ctx?.clearOperationalFocus()}
            className="text-[0.8125rem] font-medium text-[var(--foreground-subtle)] transition-colors duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)] hover:text-[var(--foreground)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
          >
            Clear lens
          </button>
        </div>
      </div>
    </div>
  );
}
