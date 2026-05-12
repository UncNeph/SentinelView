import { NextResponse } from "next/server";

import { getSessionContext } from "@/lib/auth/session-context";
import { enforceApiRateLimits } from "@/lib/rate-limit/http";
import { heavySimulationLimits } from "@/lib/rate-limit/rules";
import { buildGovernanceReviewPackage } from "@/services/governance-traceability";

import type { ApiErrorBody } from "@/types/api";

/** JSON governance & traceability package: provenance, scoring ledger, propagation logs, audit references. */
export async function GET(): Promise<NextResponse<unknown | ApiErrorBody>> {
  const ctx = await getSessionContext();

  if (!ctx.configured) {
    return NextResponse.json(
      { error: "Supabase is not configured on the server.", code: "not_configured" },
      { status: 503 },
    );
  }

  if (!ctx.user) {
    return NextResponse.json({ error: "Unauthorized", code: "unauthorized" }, { status: 401 });
  }

  if (!ctx.organization) {
    return NextResponse.json(
      { error: "Organization not found for this session.", code: "missing_org" },
      { status: 404 },
    );
  }

  const limited = enforceApiRateLimits(
    { userId: ctx.user.id, organizationId: ctx.organization.id },
    heavySimulationLimits,
  );
  if (limited) return limited;

  const pkg = await buildGovernanceReviewPackage(ctx.organization.id);
  if (!pkg) {
    return NextResponse.json(
      { error: "Governance package could not be built for this organization.", code: "unavailable" },
      { status: 404 },
    );
  }

  return NextResponse.json(pkg, {
    headers: {
      "Cache-Control": "private, no-store",
    },
  });
}
