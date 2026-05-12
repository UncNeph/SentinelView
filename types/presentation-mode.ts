/**
 * Operational "altitude": same SentinelView engine and data, different depth of UI.
 * Executive = posture, outcomes, coordination framing.
 * Analyst = propagation, scoring mechanics, graph structure.
 * Present = leadership walkthrough — curated flow, calmer chrome, briefing-first pacing.
 */
export type PresentationMode = "executive" | "analyst" | "present";

export const PRESENTATION_MODES: readonly PresentationMode[] = [
  "executive",
  "analyst",
  "present",
] as const;

export function isPresentationMode(value: string | undefined | null): value is PresentationMode {
  return value === "executive" || value === "analyst" || value === "present";
}
