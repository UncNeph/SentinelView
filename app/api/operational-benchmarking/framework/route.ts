import { NextResponse } from "next/server";

import { getSessionContext } from "@/lib/auth/session-context";
import { buildOperationalBenchmarkingFramework } from "@/services/operational-benchmarking";

import type { ApiErrorBody } from "@/types/api";

/** Internal operational benchmarking — rubrics and self-history only. */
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

  const framework = await buildOperationalBenchmarkingFramework(ctx.organization.id);
  if (!framework) {
    return NextResponse.json(
      { error: "Operational benchmarking could not be built.", code: "unavailable" },
      { status: 404 },
    );
  }

  return NextResponse.json(framework, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
