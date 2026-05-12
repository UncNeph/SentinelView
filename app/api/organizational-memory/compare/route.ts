import { NextResponse } from "next/server";

import { getSessionContext } from "@/lib/auth/session-context";
import { enforceApiRateLimits } from "@/lib/rate-limit/http";
import { organizationalMemoryCompareLimits } from "@/lib/rate-limit/rules";
import { compareOrganizationMemoryEntries } from "@/services/organizational-memory/compare-memory-entries";
import { detectOperationalMemoryDrift } from "@/services/organizational-memory/operational-drift";
import { getOrganizationMemoryEntry } from "@/services/organizational-memory/get-memory-entry";

/** Historical comparison between two stored captures + drift scan. */
export async function GET(req: Request) {
  const ctx = await getSessionContext();
  if (!ctx.user || !ctx.organization) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const limited = enforceApiRateLimits(
    { userId: ctx.user.id, organizationId: ctx.organization.id },
    organizationalMemoryCompareLimits,
  );
  if (limited) return limited;

  const url = new URL(req.url);
  const baselineId = url.searchParams.get("baselineId")?.trim();
  const currentId = url.searchParams.get("currentId")?.trim();
  if (!baselineId || !currentId) {
    return NextResponse.json(
      { error: "Query parameters baselineId and currentId are required." },
      { status: 400 },
    );
  }

  const comparison = await compareOrganizationMemoryEntries(
    ctx.organization.id,
    baselineId,
    currentId,
  );
  if (!comparison) {
    return NextResponse.json({ error: "One or both captures were not found." }, { status: 404 });
  }

  const [baselineEntry, currentEntry] = await Promise.all([
    getOrganizationMemoryEntry(ctx.organization.id, baselineId),
    getOrganizationMemoryEntry(ctx.organization.id, currentId),
  ]);
  const drift =
    baselineEntry && currentEntry
      ? detectOperationalMemoryDrift(baselineEntry, currentEntry)
      : [];

  return NextResponse.json(
    { comparison, drift },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
