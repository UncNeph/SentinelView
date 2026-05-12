import { NextResponse } from "next/server";

import { getSessionContext } from "@/lib/auth/session-context";
import { enforceApiRateLimits } from "@/lib/rate-limit/http";
import { heavySimulationLimits } from "@/lib/rate-limit/rules";
import { buildBoardroomReport } from "@/services/boardroom-reporting";

import type { ApiErrorBody } from "@/types/api";

/** Boardroom-ready operational resilience briefing (Markdown download). */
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

  const orgName = ctx.organization.name?.trim() || "Organization";
  const report = await buildBoardroomReport({
    organizationId: ctx.organization.id,
    organizationName: orgName,
  });

  if (!report) {
    return NextResponse.json(
      { error: "Boardroom briefing could not be generated.", code: "unavailable" },
      { status: 404 },
    );
  }

  const safeSlug = orgName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
  const dateStamp = new Date().toISOString().slice(0, 10);
  const filename = `sentinelview-boardroom-${safeSlug || "org"}-${dateStamp}.md`;

  return new NextResponse(report.document.markdown, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
