import { NextResponse } from "next/server";

import { getSessionContext } from "@/lib/auth/session-context";
import { getOrganizationMemoryEntry } from "@/services/organizational-memory/get-memory-entry";

type RouteParams = { params: Promise<{ id: string }> };

/** Fetch a single immutable memory capture by id. */
export async function GET(_req: Request, ctxParams: RouteParams) {
  const ctx = await getSessionContext();
  if (!ctx.user || !ctx.organization) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await ctxParams.params;
  const entry = await getOrganizationMemoryEntry(ctx.organization.id, id);
  if (!entry) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(entry, { status: 200, headers: { "Cache-Control": "no-store" } });
}
