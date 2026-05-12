"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils/cn";

import { EscalationProgressionSystem } from "@/components/simulation/escalation-progression-system";

import type { SimulationRunResult } from "@/types/simulation";

type PresentationPropagationStageProps = {
  run: SimulationRunResult;
};

/**
 * Propagation playback with optional fullscreen — suitable for conference rooms, no decorative flair.
 */
export function PresentationPropagationStage({ run }: PresentationPropagationStageProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [fullscreen, setFullscreen] = useState(false);

  const sync = useCallback(() => {
    setFullscreen(document.fullscreenElement === hostRef.current);
  }, []);

  useEffect(() => {
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, [sync]);

  const enter = useCallback(async () => {
    const el = hostRef.current;
    if (!el?.requestFullscreen) return;
    try {
      await el.requestFullscreen();
    } catch {
      /* user gesture or policy */
    }
  }, []);

  const exit = useCallback(async () => {
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {
        /* noop */
      }
    }
  }, []);

  return (
    <div
      ref={hostRef}
      className={cn(
        "rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-sm)] sm:p-6",
        fullscreen && "flex min-h-screen flex-col rounded-none border-0 p-6 sm:p-8",
      )}
    >
      <div className="mb-4 flex flex-wrap items-center justify-end gap-2">
        {!fullscreen ? (
          <button
            type="button"
            onClick={enter}
            className="rounded-lg border border-[var(--border-strong)] bg-[var(--surface-muted)]/60 px-4 py-2 text-sm font-medium text-[var(--foreground)] shadow-[var(--shadow-xs)] transition-[border-color,background-color] duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)] hover:border-[var(--accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
          >
            Fullscreen playback
          </button>
        ) : (
          <button
            type="button"
            onClick={exit}
            className="rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 text-sm font-medium text-[var(--foreground)] shadow-[var(--shadow-xs)] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
          >
            Exit fullscreen
          </button>
        )}
      </div>
      <div className={cn("min-w-0 flex-1", fullscreen && "overflow-y-auto")}>
        <EscalationProgressionSystem run={run} />
      </div>
    </div>
  );
}
