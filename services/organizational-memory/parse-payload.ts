import type { OrganizationMemoryPayloadV1 } from "@/types/organizational-memory";

export function parseOrganizationMemoryPayload(value: unknown): OrganizationMemoryPayloadV1 | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Partial<OrganizationMemoryPayloadV1>;
  if (v.schemaVersion !== "1" || !v.memoryEntryId || !v.resilienceSnapshot) return null;
  return v as OrganizationMemoryPayloadV1;
}
