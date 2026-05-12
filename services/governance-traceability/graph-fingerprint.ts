import "server-only";

import { createHash } from "node:crypto";

import type { OrganizationalRiskGraph } from "@/types/risk-graph";
import type { GraphProvenanceFingerprint } from "@/types/governance-traceability";

/**
 * Stable structural digest of the graph identity used for provenance (not a security hash of content).
 */
export function buildGraphProvenanceFingerprint(
  graph: OrganizationalRiskGraph,
): GraphProvenanceFingerprint {
  const nodeSig = [...graph.nodes]
    .map((n) => n.id)
    .sort()
    .join("\n");
  const edgeSig = [...graph.edges]
    .map((e) => `${e.id}|${e.kind}|${e.source}|${e.target}`)
    .sort()
    .join("\n");
  const payload = `${graph.organizationId}\n${graph.generatedAt}\n${nodeSig}\n${edgeSig}`;
  const hash16 = createHash("sha256").update(payload, "utf8").digest("hex").slice(0, 16);

  return {
    algorithm: "sha256-trunc16",
    hash16,
    organizationId: graph.organizationId,
    graphGeneratedAt: graph.generatedAt,
    nodeCount: graph.nodes.length,
    edgeCount: graph.edges.length,
  };
}
