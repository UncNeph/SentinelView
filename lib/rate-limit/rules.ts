import { commitSlidingWindows, peekSlidingWindows } from "@/lib/rate-limit/sliding-window";

import type { DualWindowSpec } from "@/lib/rate-limit/sliding-window";

export type RateLimitScope = "user" | "organization";

export type NamedRateLimit = {
  /** Logical bucket name; same name + scope share limits across routes when desired. */
  name: string;
  scope: RateLimitScope;
  windows: DualWindowSpec;
};

export type RateLimitIdentity = {
  userId: string;
  organizationId?: string | null;
};

function buildKey(rule: NamedRateLimit, identity: RateLimitIdentity): string | null {
  if (rule.scope === "organization" && !identity.organizationId) return null;
  if (rule.scope === "user") return `u:${identity.userId}:${rule.name}`;
  return `o:${identity.organizationId}:${rule.name}`;
}

/**
 * Apply rules in order; all must peek free before any commit (no partial user/org consumption).
 */
export function consumeRateLimits(
  identity: RateLimitIdentity,
  rules: NamedRateLimit[],
): { ok: true } | { ok: false; retryAfterSec: number } {
  const pending: { key: string; windows: DualWindowSpec }[] = [];
  for (const rule of rules) {
    const key = buildKey(rule, identity);
    if (!key) continue;
    const peek = peekSlidingWindows(key, rule.windows);
    if (!peek.ok) return peek;
    pending.push({ key, windows: rule.windows });
  }
  for (const p of pending) {
    commitSlidingWindows(p.key, p.windows);
  }
  return { ok: true };
}

/** Runs full scenario suites or other CPU-heavy deterministic engines. */
export const heavySimulationLimits: NamedRateLimit[] = [
  {
    name: "heavy_sim",
    scope: "user",
    windows: {
      primary: { max: 28, windowMs: 15 * 60 * 1000 },
      burst: { max: 5, windowMs: 60 * 1000 },
    },
  },
  {
    name: "heavy_sim",
    scope: "organization",
    windows: {
      primary: { max: 22, windowMs: 15 * 60 * 1000 },
      burst: { max: 4, windowMs: 60 * 1000 },
    },
  },
];

/** POST /api/organizational-memory/capture */
export const memoryCaptureLimits: NamedRateLimit[] = [
  {
    name: "mem_capture",
    scope: "user",
    windows: {
      primary: { max: 45, windowMs: 15 * 60 * 1000 },
      burst: { max: 10, windowMs: 2 * 60 * 1000 },
    },
  },
  {
    name: "mem_capture",
    scope: "organization",
    windows: {
      primary: { max: 35, windowMs: 15 * 60 * 1000 },
      burst: { max: 8, windowMs: 2 * 60 * 1000 },
    },
  },
];

/** POST /api/comparative-resilience/compare */
export const comparativeCompareLimits: NamedRateLimit[] = [
  {
    name: "compare_post",
    scope: "user",
    windows: {
      primary: { max: 80, windowMs: 15 * 60 * 1000 },
      burst: { max: 18, windowMs: 60 * 1000 },
    },
  },
  {
    name: "compare_post",
    scope: "organization",
    windows: {
      primary: { max: 60, windowMs: 15 * 60 * 1000 },
      burst: { max: 14, windowMs: 60 * 1000 },
    },
  },
];

/** GET /api/organizational-memory/compare — bounded analysis between stored captures. */
export const organizationalMemoryCompareLimits: NamedRateLimit[] = [
  {
    name: "mem_compare_get",
    scope: "user",
    windows: {
      primary: { max: 90, windowMs: 15 * 60 * 1000 },
      burst: { max: 25, windowMs: 60 * 1000 },
    },
  },
  {
    name: "mem_compare_get",
    scope: "organization",
    windows: {
      primary: { max: 70, windowMs: 15 * 60 * 1000 },
      burst: { max: 20, windowMs: 60 * 1000 },
    },
  },
];

/** Server action: organization onboarding create (rare, abuse-sensitive). */
export const onboardingCreateLimits: NamedRateLimit[] = [
  {
    name: "onboarding_org",
    scope: "user",
    windows: {
      primary: { max: 12, windowMs: 60 * 60 * 1000 },
      burst: { max: 4, windowMs: 10 * 60 * 1000 },
    },
  },
];
