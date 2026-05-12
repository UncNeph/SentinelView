import { NextResponse } from "next/server";

import { getSessionContext } from "@/lib/auth/session-context";
import { enforceApiRateLimits } from "@/lib/rate-limit/http";
import { memoryCaptureLimits } from "@/lib/rate-limit/rules";
import { recordOrganizationMemoryCapture } from "@/services/organizational-memory/record-memory-capture";

import type { OrganizationMemoryTriggerKind } from "@/types/organizational-memory";

const TRIGGERS = new Set<OrganizationMemoryTriggerKind>([
  "manual",
  "scheduled",
  "post_simulation",
  "post_profiling",
  "api",
  "system",
]);

function parseTrigger(value: unknown): OrganizationMemoryTriggerKind {
  if (typeof value === "string" && TRIGGERS.has(value as OrganizationMemoryTriggerKind)) {
    return value as OrganizationMemoryTriggerKind;
  }
  return "manual";
}

/** Append an immutable organizational memory capture for the current tenant. */
export async function POST(req: Request) {
  const ctx = await getSessionContext();
  if (!ctx.user || !ctx.organization) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const limited = enforceApiRateLimits(
    { userId: ctx.user.id, organizationId: ctx.organization.id },
    memoryCaptureLimits,
  );
  if (limited) return limited;

  let body: { label?: string | null; triggerKind?: string } = {};
  try {
    if (req.headers.get("content-type")?.includes("application/json")) {
      body = (await req.json()) as typeof body;
    }
  } catch {
    body = {};
  }

  const result = await recordOrganizationMemoryCapture({
    organizationId: ctx.organization.id,
    organizationName: ctx.organization.name?.trim() || "Organization",
    triggerKind: parseTrigger(body.triggerKind),
    label: body.label ?? null,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.reason }, { status: 400 });
  }

  return NextResponse.json(
    { id: result.id, capturedAt: result.capturedAt },
    { status: 201, headers: { "Cache-Control": "no-store" } },
  );
}
