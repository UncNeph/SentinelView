import { NextResponse } from "next/server";

import { getSessionContext } from "@/lib/auth/session-context";

import type { ApiErrorBody, OrganizationProfileResponse } from "@/types/api";

export async function GET(): Promise<
  NextResponse<OrganizationProfileResponse | ApiErrorBody>
> {
  const ctx = await getSessionContext();

  if (!ctx.configured) {
    return NextResponse.json(
      { error: "Supabase is not configured on the server.", code: "not_configured" },
      { status: 503 },
    );
  }

  if (!ctx.user) {
    return NextResponse.json(
      { error: "Unauthorized", code: "unauthorized" },
      { status: 401 },
    );
  }

  if (!ctx.organization || !ctx.profile) {
    return NextResponse.json(
      {
        error: "Complete organization onboarding to access this resource.",
        code: "onboarding_required",
      },
      { status: 404 },
    );
  }

  const body: OrganizationProfileResponse = {
    organization: {
      id: ctx.organization.id,
      name: ctx.organization.name,
      industry: ctx.organization.industry,
      employee_count: ctx.organization.employee_count,
      compliance_targets: ctx.organization.compliance_targets,
    },
    profile: {
      id: ctx.profile.id,
      role: ctx.profile.role,
      full_name: ctx.profile.full_name,
    },
  };

  return NextResponse.json(body);
}
