import { externalEntityNodeId } from "@/services/risk-graph/node-ids";

import type { GraphNodeId } from "@/types/risk-graph";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const KNOWN_PREFIXES = [
  "org:",
  "user:",
  "asset:",
  "control:",
  "vendor:",
  "system:",
  "workflow:",
  "privileged:",
  "compliance:",
  "external:",
] as const;

function hasKnownPrefix(value: string): boolean {
  return KNOWN_PREFIXES.some((p) => value.startsWith(p));
}

export function slugifyEntityLabel(raw: string): string {
  const s = raw.trim().toLowerCase();
  const slug = s
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug.length > 0 ? slug : "unknown";
}

/**
 * Normalizes dependency endpoints from the `dependencies` table or profiling text
 * into stable graph node ids without requiring callers to use a graph database.
 */
export function resolveGraphNodeId(raw: string): GraphNodeId {
  const trimmed = raw.trim();
  if (!trimmed) {
    return externalEntityNodeId("empty");
  }
  if (hasKnownPrefix(trimmed)) {
    return trimmed;
  }
  if (UUID_RE.test(trimmed)) {
    return `asset:${trimmed}`;
  }
  return externalEntityNodeId(slugifyEntityLabel(trimmed));
}
