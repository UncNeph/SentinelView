import { NextResponse } from "next/server";

import { getSessionContext } from "@/lib/auth/session-context";
import { buildOrganizationMemoryTimeline } from "@/services/organizational-memory/memory-timeline";
import { listOrganizationMemoryEntries } from "@/services/organizational-memory/list-memory-entries";
import { buildScenarioEvolutionHistory } from "@/services/organizational-memory/scenario-evolution";

/** Executive-readable change timeline + per-scenario evolution across stored captures. */
export async function GET(req: Request) {
  const ctx = await getSessionContext();
  if (!ctx.user || !ctx.organization) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(req.url);
  const limit = Math.min(Math.max(Number(url.searchParams.get("limit")) || 80, 2), 200);

  const asc = await listOrganizationMemoryEntries(ctx.organization.id, {
    limit,
    ascending: true,
  });

  const segments = buildOrganizationMemoryTimeline(asc);
  const scenarioEvolution = buildScenarioEvolutionHistory(asc);

  return NextResponse.json(
    {
      schemaVersion: "1",
      captureCount: asc.length,
      segments,
      scenarioEvolution,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
