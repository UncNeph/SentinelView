import { NextResponse } from "next/server";

import { getSessionContext } from "@/lib/auth/session-context";
import { enforceApiRateLimits } from "@/lib/rate-limit/http";
import { heavySimulationLimits } from "@/lib/rate-limit/rules";
import {
  buildGovernanceReviewMarkdown,
  buildGovernanceReviewPackage,
} from "@/services/governance-traceability";

import type { ApiErrorBody } from "@/types/api";

/** Review-ready Markdown: traceability tables and structured narrative (no SIEM-style logs). */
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

  const markdown = buildGovernanceReviewMarkdown(pkg);
  const slug = ctx.organization.name?.trim().replace(/\s+/g, "-").slice(0, 40) || "organization";

  return new NextResponse(markdown, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "private, no-store",
      "Content-Disposition": `attachment; filename="sentinelview-governance-${slug}.md"`,
    },
  });
}
