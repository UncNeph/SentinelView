"use client";

import type { ReactNode } from "react";

import { cn } from "@/lib/utils/cn";

import { usePresentationModeOptional } from "@/components/presentation/presentation-mode-context";

type PresentationAwareMainProps = {
  children: ReactNode;
};

/**
 * Main column widens slightly in presentation altitude for calmer slide-like pacing.
 */
export function PresentationAwareMain({ children }: PresentationAwareMainProps) {
  const present = usePresentationModeOptional()?.mode === "present";

  return (
    <main
      className={cn(
        "mx-auto w-full max-w-[var(--content-max)] flex-1 overflow-y-auto px-5 py-8 sm:px-8 sm:py-10 md:py-11",
        present &&
          "motion-safe:transition-[padding,max-width] motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,0.4,0,1)] max-w-[72rem] px-6 sm:px-10 md:py-12",
      )}
    >
      {children}
    </main>
  );
}
