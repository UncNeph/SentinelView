import { PROFILING_STEPS } from "@/lib/profiling/steps";

import { cn } from "@/lib/utils/cn";

type ProfilingProgressProps = {
  currentIndex: number;
};

export function ProfilingProgress({ currentIndex }: ProfilingProgressProps) {
  return (
    <ol
      className="flex flex-wrap gap-2 sm:gap-2.5"
      aria-label="Profiling steps"
    >
      {PROFILING_STEPS.map((step, index) => {
        const status =
          index < currentIndex ? "complete" : index === currentIndex ? "current" : "upcoming";
        return (
          <li key={step.id} aria-current={status === "current" ? "step" : undefined}>
            <span
              className={cn(
                "inline-flex max-w-full items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-medium transition-[border-color,background-color,color,box-shadow] duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)] sm:text-xs",
                status === "complete" &&
                  "border-[var(--border-strong)] bg-[var(--surface)] text-[var(--foreground-muted)] shadow-[var(--shadow-xs)]",
                status === "current" &&
                  "border-[var(--accent)] bg-[var(--muted)] text-[var(--foreground)] shadow-[var(--shadow-xs)]",
                status === "upcoming" &&
                  "border-[var(--border)] bg-[var(--surface-muted)]/90 text-[var(--foreground-subtle)]",
              )}
            >
              <span
                className={cn(
                  "tabular-nums",
                  status === "current"
                    ? "text-[var(--foreground)]"
                    : "text-[var(--foreground-subtle)]",
                )}
              >
                {index + 1}
              </span>
              <span className="min-w-0 truncate sm:whitespace-normal">{step.label}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
