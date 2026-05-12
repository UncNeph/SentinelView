import { NextResponse } from "next/server";

import { getSessionContext } from "@/lib/auth/session-context";
import { buildStrategicPlanningWorkspace } from "@/services/strategic-planning";

import type { ApiErrorBody } from "@/types/api";

/** Deterministic planning workspace: what-if graph edits with suite reruns and comparisons. */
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

  const workspace = await buildStrategicPlanningWorkspace(ctx.organization.id);
  if (!workspace) {
    return NextResponse.json(
      { error: "Strategic planning workspace could not be built.", code: "unavailable" },
      { status: 404 },
    );
  }

  return NextResponse.json(workspace, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
