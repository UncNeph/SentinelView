import { NextResponse } from "next/server";

import { getSessionContext } from "@/lib/auth/session-context";
import { enforceApiRateLimits } from "@/lib/rate-limit/http";
import { comparativeCompareLimits } from "@/lib/rate-limit/rules";
import { compareResilienceSnapshots } from "@/services/comparative-resilience/compare-snapshots";
import { validateResilienceComparableSnapshot } from "@/services/comparative-resilience/validate-snapshot";

import type { ResilienceComparableSnapshot } from "@/types/comparative-resilience";

type CompareBody = {
  baseline?: ResilienceComparableSnapshot;
  current?: ResilienceComparableSnapshot;
};

/**
 * POST two `ResilienceComparableSnapshot` payloads (e.g. from `/snapshot` at different times).
 * Response is a deterministic `ResilienceComparisonResult` with deltas and executive lines.
 */
export async function POST(req: Request) {
  const ctx = await getSessionContext();
  if (!ctx.user || !ctx.organization) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const limited = enforceApiRateLimits(
    { userId: ctx.user.id, organizationId: ctx.organization.id },
    comparativeCompareLimits,
  );
  if (limited) return limited;

  let body: CompareBody;
  try {
    body = (await req.json()) as CompareBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const b = validateResilienceComparableSnapshot(body.baseline);
  const c = validateResilienceComparableSnapshot(body.current);
  if (!b.ok) {
    return NextResponse.json({ error: "Invalid baseline snapshot.", issues: b.issues }, { status: 400 });
  }
  if (!c.ok) {
    return NextResponse.json({ error: "Invalid current snapshot.", issues: c.issues }, { status: 400 });
  }

  const baseline = b.snapshot;
  const current = c.snapshot;

  if (baseline.organizationId !== ctx.organization.id || current.organizationId !== ctx.organization.id) {
    return NextResponse.json(
      {
        error: "Snapshots must belong to the signed-in organization for this endpoint.",
      },
      { status: 403 },
    );
  }

  const result = compareResilienceSnapshots(baseline, current);
  return NextResponse.json(result, { status: 200, headers: { "Cache-Control": "no-store" } });
}
