import type { GraphNodeId } from "@/types/risk-graph";

export function organizationNodeId(organizationId: string): GraphNodeId {
  return `org:${organizationId}`;
}

export function userNodeId(userId: string): GraphNodeId {
  return `user:${userId}`;
}

export function assetNodeId(assetId: string): GraphNodeId {
  return `asset:${assetId}`;
}

export function controlNodeId(controlId: string): GraphNodeId {
  return `control:${controlId}`;
}

export function vendorNodeId(slug: string): GraphNodeId {
  return `vendor:${slug}`;
}

export function systemArchetypeNodeId(key: string): GraphNodeId {
  return `system:${key}`;
}

export function workflowNodeId(key: string): GraphNodeId {
  return `workflow:${key}`;
}

export function privilegedPostureNodeId(scope: string): GraphNodeId {
  return `privileged:${scope}`;
}

export function complianceObligationNodeId(slug: string): GraphNodeId {
  return `compliance:${slug}`;
}

export function externalEntityNodeId(slug: string): GraphNodeId {
  return `external:${slug}`;
}
