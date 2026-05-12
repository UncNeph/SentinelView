import { consumeRateLimits } from "@/lib/rate-limit/rules";

import type { NamedRateLimit, RateLimitIdentity } from "@/lib/rate-limit/rules";

export function isActionRateLimited(
  identity: RateLimitIdentity,
  rules: NamedRateLimit[],
): { limited: true; retryAfterSec: number } | { limited: false } {
  const result = consumeRateLimits(identity, rules);
  if (result.ok) return { limited: false };
  return { limited: true, retryAfterSec: result.retryAfterSec };
}
