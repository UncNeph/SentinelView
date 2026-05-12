import { GRAPH_EDGE_KINDS, type GraphEdgeKind } from "@/types/risk-graph";

const ALLOWED = new Set<string>(GRAPH_EDGE_KINDS);

export function normalizeEdgeKind(raw: string | null | undefined): GraphEdgeKind {
  if (!raw) return "depends_on";
  const key = raw.trim();
  return ALLOWED.has(key) ? (key as GraphEdgeKind) : "depends_on";
}
