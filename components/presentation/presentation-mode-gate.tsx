"use client";

import type { ReactNode } from "react";

import { usePresentationModeOptional } from "@/components/presentation/presentation-mode-context";

import type { PresentationMode } from "@/types/presentation-mode";

type PresentationModeGateProps = {
  mode: PresentationMode;
  children: ReactNode;
};

function matchesGateTarget(target: PresentationMode, current: PresentationMode): boolean {
  if (target === "executive") {
    return current === "executive" || current === "present";
  }
  return current === target;
}

/**
 * Presentation-only branch: same server data, different composition. No duplicate engine calls.
 * `executive` targets also render in `present` mode so leadership sees posture-first surfaces.
 */
export function PresentationModeGate({ mode: target, children }: PresentationModeGateProps) {
  const ctx = usePresentationModeOptional();
  if (!ctx || !matchesGateTarget(target, ctx.mode)) return null;
  return <>{children}</>;
}
