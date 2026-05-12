/**
 * Organizational risk intelligence — composes Supabase context with the in-memory risk graph.
 */
export { analyzeOrganizationalRisk } from "@/services/risk-engine/analyze-organization";
export { recomputeOrganizationalRiskAnalysis } from "@/services/risk-engine/recompute-analysis";
export { loadOrganizationalRiskGraphSource } from "@/services/risk-engine/load-organizational-graph-context";
