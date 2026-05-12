"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useId, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils/cn";

export type ProgressiveDisclosureProps = {
  title: string;
  /** Optional short label (e.g. “Level 2”) */
  badge?: string;
  /** Always visible — keep concise for executive scan */
  summary: ReactNode;
  /** Expandable body */
  children: ReactNode;
  defaultOpen?: boolean;
  learnMoreLabel?: string;
  showLessLabel?: string;
  className?: string;
  /** Softer surface for nested stacks */
  variant?: "default" | "muted";
};

/**
 * Summary-first disclosure: reduces simultaneous detail without removing depth.
 */
export function ProgressiveDisclosure({
  title,
  badge,
  summary,
  children,
  defaultOpen = false,
  learnMoreLabel = "Learn more",
  showLessLabel = "Hide",
  className,
  variant = "default",
}: ProgressiveDisclosureProps) {
  const [open, setOpen] = useState(defaultOpen);
  const uid = useId();
  const panelId = `${uid}-panel`;
  const baseSurface =
    variant === "muted"
      ? "border-[var(--border)] bg-[var(--surface-muted)]/60"
      : "border-[var(--border)] bg-[var(--surface)]";

  return (
    <div
      className={cn(
        "overflow-hidden rounded-[var(--radius-card)] shadow-[var(--shadow-xs)]",
        baseSurface,
        className,
      )}
    >
      <div className="px-4 py-4 sm:px-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
                {title}
              </h3>
              {badge ? (
                <span className="rounded bg-[var(--muted)] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--foreground-muted)]">
                  {badge}
                </span>
              ) : null}
            </div>
            <div className="mt-2 text-sm leading-relaxed text-[var(--foreground-muted)]">
              {summary}
            </div>
          </div>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((v) => !v)}
            className="shrink-0 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-2 text-left text-sm font-medium text-[var(--foreground)] shadow-[var(--shadow-xs)] transition-[color,background-color,border-color,box-shadow] duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)] hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] active:bg-[var(--surface-muted)]"
          >
            {open ? showLessLabel : learnMoreLabel}
          </button>
        </div>
      </div>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            id={panelId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 0.4, 0, 1] }}
            className="border-t border-[var(--border)]"
          >
            <div className="px-4 py-5 sm:px-5">{children}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export function truncateText(text: string, maxChars: number): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= maxChars) return t;
  return `${t.slice(0, maxChars - 1).trim()}…`;
}
