import "server-only";

import { isPresentationMode, type PresentationMode } from "@/types/presentation-mode";

import type { OrganizationRole } from "@/types/database";

/**
 * Cookie wins when valid (explicit user intent).
 * Otherwise default from org role: members see briefing-first posture; owners/admins see analyst depth.
 */
export function resolvePresentationMode(
  cookieValue: string | undefined,
  role: OrganizationRole | undefined | null,
): PresentationMode {
  if (isPresentationMode(cookieValue)) {
    return cookieValue;
  }
  if (role === "owner" || role === "admin") {
    return "analyst";
  }
  return "executive";
}
