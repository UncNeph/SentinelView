"use client";

import { cn } from "@/lib/utils/cn";

import { usePresentationMode } from "@/components/presentation/presentation-mode-context";

import type { PresentationMode } from "@/types/presentation-mode";

const OPTIONS: { id: PresentationMode; label: string; hint: string }[] = [
  {
    id: "executive",
    label: "Executive",
    hint: "Posture, outcomes, priorities",
  },
  {
    id: "present",
    label: "Present",
    hint: "Walkthrough, curated demos, fullscreen playback",
  },
  {
    id: "analyst",
    label: "Analyst",
    hint: "Chains, scoring, layers",
  },
];

export function PresentationAltitudeControl() {
  const { mode, setMode } = usePresentationMode();

  return (
    <div className="flex w-full flex-col gap-2 sm:w-auto sm:items-end">
      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--foreground-subtle)]">
        Operational altitude
      </p>
      <div
        role="radiogroup"
        aria-label="Presentation altitude"
        className="inline-flex rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[var(--surface-muted)]/80 p-0.5 shadow-[var(--shadow-xs)]"
      >
        {OPTIONS.map((opt) => {
          const selected = mode === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setMode(opt.id)}
              title={opt.hint}
              className={cn(
                "relative min-w-[5.75rem] rounded-[calc(var(--radius-card)-2px)] px-2.5 py-2 text-center text-xs font-semibold transition-[color,background-color,box-shadow] duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] sm:min-w-[6.25rem] sm:px-3",
                selected
                  ? "bg-[var(--surface)] text-[var(--foreground)] shadow-[var(--shadow-xs)]"
                  : "text-[var(--foreground-muted)] hover:text-[var(--foreground)]",
              )}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
