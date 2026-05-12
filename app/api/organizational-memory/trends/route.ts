import { NextResponse } from "next/server";

import { getSessionContext } from "@/lib/auth/session-context";
import { listOrganizationMemoryEntries } from "@/services/organizational-memory/list-memory-entries";
import { summarizeOrganizationMemoryTrends } from "@/services/organizational-memory/memory-trends";

/** Deterministic trend rollup over the latest N captures. */
export async function GET(req: Request) {
  const ctx = await getSessionContext();
  if (!ctx.user || !ctx.organization) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(req.url);
  const windowSize = Math.min(Math.max(Number(url.searchParams.get("window")) || 12, 2), 120);

  const recent = await listOrganizationMemoryEntries(ctx.organization.id, {
    limit: windowSize,
    ascending: false,
  });

  const summary = summarizeOrganizationMemoryTrends(recent, windowSize);

  return NextResponse.json(summary, {
    status: 200,
    headers: { "Cache-Control": "no-store" },
  });
}
