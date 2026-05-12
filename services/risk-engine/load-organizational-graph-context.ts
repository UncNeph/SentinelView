import "server-only";

import { parseOperationalProfileJson } from "@/services/risk-graph/profiling-adapters";
import type { OrganizationalRiskGraphSource } from "@/services/risk-graph/build-graph";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function loadOrganizationalRiskGraphSource(
  organizationId: string,
): Promise<OrganizationalRiskGraphSource | null> {
  const supabase = await createServerSupabaseClient();

  const [
    organizationResult,
    profilesResult,
    assetsResult,
    controlsResult,
    dependenciesResult,
    operationalProfileResult,
  ] = await Promise.all([
    supabase.from("organizations").select("*").eq("id", organizationId).maybeSingle(),
    supabase
      .from("profiles")
      .select("*")
      .eq("organization_id", organizationId),
    supabase.from("assets").select("*").eq("organization_id", organizationId),
    supabase.from("controls").select("*").eq("organization_id", organizationId),
    supabase.from("dependencies").select("*").eq("organization_id", organizationId),
    supabase
      .from("organization_operational_profiles")
      .select("*")
      .eq("organization_id", organizationId)
      .maybeSingle(),
  ]);

  if (organizationResult.error || !organizationResult.data) {
    return null;
  }

  return {
    organization: organizationResult.data,
    profiles: profilesResult.data ?? [],
    assets: assetsResult.data ?? [],
    controls: controlsResult.data ?? [],
    dependencies: dependenciesResult.data ?? [],
    operationalProfile: parseOperationalProfileJson(
      operationalProfileResult.data ?? null,
    ),
    generatedAt: new Date().toISOString(),
  };
}
