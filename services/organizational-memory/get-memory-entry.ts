import "server-only";

import { createServerSupabaseClient } from "@/lib/supabase/server";
import { parseOrganizationMemoryPayload } from "@/services/organizational-memory/parse-payload";

import type { OrganizationMemoryEntryRow } from "@/types/organizational-memory";

export async function getOrganizationMemoryEntry(
  organizationId: string,
  entryId: string,
): Promise<OrganizationMemoryEntryRow | null> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("organization_memory_entries")
    .select("*")
    .eq("organization_id", organizationId)
    .eq("id", entryId)
    .maybeSingle();

  if (error || !data) return null;
  const payload = parseOrganizationMemoryPayload(data.payload);
  if (!payload) return null;

  return {
    id: data.id,
    organization_id: data.organization_id,
    captured_at: data.captured_at,
    trigger_kind: data.trigger_kind as OrganizationMemoryEntryRow["trigger_kind"],
    label: data.label,
    schema_version: data.schema_version,
    payload,
    created_at: data.created_at,
  };
}
