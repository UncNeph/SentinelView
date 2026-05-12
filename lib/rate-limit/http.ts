import { NextResponse } from "next/server";

import { consumeRateLimits } from "@/lib/rate-limit/rules";

import type { NamedRateLimit, RateLimitIdentity } from "@/lib/rate-limit/rules";
import type { ApiErrorBody } from "@/types/api";

export function rateLimitedResponse(retryAfterSec: number): NextResponse<ApiErrorBody> {
  return NextResponse.json(
    {
      error:
        "Too many requests right now. Please wait a moment and try again — this protects shared capacity during the pilot.",
      code: "rate_limited",
      retryAfter: retryAfterSec,
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(retryAfterSec),
        "Cache-Control": "no-store",
      },
    },
  );
}

/**
 * Returns a 429 JSON response if any limit fails; otherwise null (continue handler).
 */
export function enforceApiRateLimits(
  identity: RateLimitIdentity,
  rules: NamedRateLimit[],
): NextResponse<ApiErrorBody> | null {
  const result = consumeRateLimits(identity, rules);
  if (result.ok) return null;
  return rateLimitedResponse(result.retryAfterSec);
}
