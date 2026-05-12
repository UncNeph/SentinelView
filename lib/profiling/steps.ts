import type { ProfilingStepId } from "@/types/operational-profile";
import { PROFILING_STEP_IDS } from "@/types/operational-profile";

export type ProfilingStepDefinition = {
  id: ProfilingStepId;
  title: string;
  /** Shown in the progress indicator */
  label: string;
  /** Executive-facing guidance under the title */
  description: string;
};

export const PROFILING_STEPS: readonly ProfilingStepDefinition[] = [
  {
    id: "company-context",
    title: "How your business runs",
    label: "Context",
    description:
      "Ground simulations in how you create value, where you operate, and what would hurt most if it stopped.",
  },
  {
    id: "security-maturity",
    title: "Security maturity",
    label: "Security",
    description:
      "Honest baselines here make downstream scenarios credible — there are no wrong answers, only blind spots.",
  },
  {
    id: "operational-dependencies",
    title: "Dependencies & bottlenecks",
    label: "Dependencies",
    description:
      "Map concentration and friction so we can show how failures propagate into customer and cash impact.",
  },
  {
    id: "compliance-targets",
    title: "Compliance expectations",
    label: "Compliance",
    description:
      "Select the regimes and obligations leadership cares about — this shapes consequence framing, not checklists.",
  },
  {
    id: "key-systems",
    title: "Key systems",
    label: "Systems",
    description:
      "Categorize a handful of archetypes so simulations can anchor on systems, not endless asset inventories.",
  },
] as const;

export function isProfilingStepId(value: string): value is ProfilingStepId {
  return (PROFILING_STEP_IDS as readonly string[]).includes(value);
}

export function getProfilingStepIndex(id: ProfilingStepId): number {
  return PROFILING_STEP_IDS.indexOf(id);
}

export function getFirstProfilingStepPath(): string {
  return `/profiling/${PROFILING_STEP_IDS[0]}`;
}

export function getProfilingStepPath(id: ProfilingStepId): string {
  return `/profiling/${id}`;
}

export function getNextProfilingStepId(
  current: ProfilingStepId,
): ProfilingStepId | null {
  const i = getProfilingStepIndex(current);
  if (i < 0 || i >= PROFILING_STEP_IDS.length - 1) return null;
  return PROFILING_STEP_IDS[i + 1]!;
}

export function getPreviousProfilingStepId(
  current: ProfilingStepId,
): ProfilingStepId | null {
  const i = getProfilingStepIndex(current);
  if (i <= 0) return null;
  return PROFILING_STEP_IDS[i - 1]!;
}

export function getStepDefinition(
  id: ProfilingStepId,
): ProfilingStepDefinition {
  const def = PROFILING_STEPS.find((s) => s.id === id);
  if (!def) {
    throw new Error(`Unknown profiling step: ${id}`);
  }
  return def;
}
