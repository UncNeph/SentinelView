import { NextResponse } from "next/server";

import { getSessionContext } from "@/lib/auth/session-context";
import { analyzeOrganizationalRisk } from "@/services/risk-engine/analyze-organization";
import { summarizeNodesByKind } from "@/services/risk-graph/exposure";

import type { ApiErrorBody } from "@/types/api";

export async function GET(): Promise<
  NextResponse<unknown | ApiErrorBody>
> {
  const ctx = await getSessionContext();

  if (!ctx.configured) {
    return NextResponse.json(
      { error: "Supabase is not configured on the server.", code: "not_configured" },
      { status: 503 },
    );
  }

  if (!ctx.user) {
    return NextResponse.json(
      { error: "Unauthorized", code: "unauthorized" },
      { status: 401 },
    );
  }

  if (!ctx.organization) {
    return NextResponse.json(
      { error: "Organization not found for this session.", code: "missing_org" },
      { status: 404 },
    );
  }

  const analysis = await analyzeOrganizationalRisk(ctx.organization.id);
  if (!analysis) {
    return NextResponse.json(
      { error: "Unable to load organization context.", code: "load_failed" },
      { status: 404 },
    );
  }

  return NextResponse.json({
    version: "1",
    generatedAt: analysis.graph.generatedAt,
    summary: {
      nodeCounts: summarizeNodesByKind(analysis.graph),
      edgeCount: analysis.graph.edges.length,
      exposure: analysis.exposure,
      scores: {
        organizationalRiskIndex: analysis.scores.organizationalRiskIndex,
        weightsVersion: analysis.scores.weightsVersion,
        preparedRiskIndex: {
          overallScore: analysis.scores.preparedRiskIndex.overallScore,
          weightsVersion: analysis.scores.preparedRiskIndex.weightsVersion,
          subcategories: analysis.scores.preparedRiskIndex.subcategories.map((s) => ({
            id: s.id,
            label: s.label,
            rawScore: s.rawScore,
            weight: s.weight,
            weightedContribution: s.weightedContribution,
          })),
          amplificationNarratives: analysis.scores.preparedRiskIndex.amplificationNarratives,
          resilienceOffsets: analysis.scores.preparedRiskIndex.resilienceOffsets,
          operationalObservations: analysis.scores.preparedRiskIndex.operationalObservations,
        },
      },
    },
    propagation: {
      maxDependencyHops: analysis.propagation.maxDependencyHops,
      reachabilitySeeds: analysis.propagation.dependencyReachability.size,
    },
    operationalLayers: {
      crossLayerSummary: analysis.operationalLayerPortfolio.crossLayerSummary,
      layers: analysis.operationalLayerPortfolio.layers.map((l) => ({
        id: l.layerId,
        label: l.label,
        nodeCount: l.nodeIds.length,
        edgeParticipationCount: l.edgeParticipationCount,
        signalMass: l.signalMass,
        observations: l.observations.slice(0, 2),
      })),
    },
    graph: analysis.graph,
  });
}
