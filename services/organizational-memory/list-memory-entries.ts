import "server-only";

import { createServerSupabaseClient } from "@/lib/supabase/server";
import { parseOrganizationMemoryPayload } from "@/services/organizational-memory/parse-payload";

import type { OrganizationMemoryEntryRow } from "@/types/organizational-memory";

export async function listOrganizationMemoryEntries(
  organizationId: string,
  options?: { limit?: number; ascending?: boolean },
): Promise<OrganizationMemoryEntryRow[]> {
  const limit = Math.min(Math.max(options?.limit ?? 50, 1), 200);
  const ascending = options?.ascending ?? false;
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("organization_memory_entries")
    .select("*")
    .eq("organization_id", organizationId)
    .order("captured_at", { ascending })
    .limit(limit);

  if (error || !data) {
    return [];
  }

  const rows: OrganizationMemoryEntryRow[] = [];
  for (const raw of data) {
    const payload = parseOrganizationMemoryPayload(raw.payload);
    if (!payload) continue;
    rows.push({
      id: raw.id,
      organization_id: raw.organization_id,
      captured_at: raw.captured_at,
      trigger_kind: raw.trigger_kind as OrganizationMemoryEntryRow["trigger_kind"],
      label: raw.label,
      schema_version: raw.schema_version,
      payload,
      created_at: raw.created_at,
    });
  }
  return rows;
}
