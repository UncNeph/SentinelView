import { NextResponse } from "next/server";

import { getSessionContext } from "@/lib/auth/session-context";
import { buildResilienceJourneyFramework } from "@/services/resilience-journey";

import type { ApiErrorBody } from "@/types/api";

/** Deterministic resilience journey payload for integrations and offline review. */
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

  const journey = await buildResilienceJourneyFramework(ctx.organization.id);
  if (!journey) {
    return NextResponse.json(
      { error: "Resilience journey could not be built.", code: "unavailable" },
      { status: 404 },
    );
  }

  return NextResponse.json(journey, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
