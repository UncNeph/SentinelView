import { NextResponse } from "next/server";

import { getSessionContext } from "@/lib/auth/session-context";
import { listOrganizationMemoryEntries } from "@/services/organizational-memory/list-memory-entries";

/** List recent immutable memory captures (newest first). */
export async function GET(req: Request) {
  const ctx = await getSessionContext();
  if (!ctx.user || !ctx.organization) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(req.url);
  const limit = Math.min(Math.max(Number(url.searchParams.get("limit")) || 50, 1), 200);

  const entries = await listOrganizationMemoryEntries(ctx.organization.id, {
    limit,
    ascending: false,
  });

  return NextResponse.json(
    {
      entries: entries.map((e) => ({
        id: e.id,
        capturedAt: e.captured_at,
        triggerKind: e.trigger_kind,
        label: e.label,
        schemaVersion: e.schema_version,
        digest: {
          preparedRiskIndex: e.payload.executiveDigest.preparedRiskIndex,
          organizationalRiskIndex: e.payload.resilienceSnapshot.scoring.organizationalRiskIndex,
          meanBlast: e.payload.resilienceSnapshot.simulationAggregate.meanBlastRadius,
          simulationCount: e.payload.simulationSummaries.length,
          remediationFingerprint: e.payload.remediationFingerprint.hash,
        },
      })),
    },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
