import "server-only";

import { createServerSupabaseClient } from "@/lib/supabase/server";

import { getFirstProfilingStepPath } from "@/lib/profiling/steps";

export async function isOperationalProfilingComplete(
  organizationId: string,
): Promise<boolean> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("organization_operational_profiles")
    .select("completed_at")
    .eq("organization_id", organizationId)
    .maybeSingle();

  if (error) {
    console.error("operational profile lookup failed", error.message);
    return false;
  }

  return Boolean(data?.completed_at);
}

/**
 * Where authenticated users with an organization should land after sign-in or org creation.
 */
export async function resolveWorkspacePath(organizationId: string): Promise<string> {
  const done = await isOperationalProfilingComplete(organizationId);
  if (done) return "/dashboard";
  return getFirstProfilingStepPath();
}
