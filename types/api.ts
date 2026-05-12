import type { Organization, Profile } from "@/types/database";

export type ApiErrorBody = {
  error: string;
  code?: string;
  details?: unknown;
  /** Present when `code` is `rate_limited` (seconds). */
  retryAfter?: number;
};

export type OrganizationProfileResponse = {
  organization: Pick<
    Organization,
    "id" | "name" | "industry" | "employee_count" | "compliance_targets"
  >;
  profile: Pick<Profile, "id" | "role" | "full_name">;
};
