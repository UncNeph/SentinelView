import { describe, expect, it } from "vitest";

import { organizationNodeId } from "@/services/risk-graph/node-ids";
import { recomputeOrganizationalRiskAnalysis } from "@/services/risk-engine/recompute-analysis";

import { buildMinimalDeterministicGraph } from "../fixtures/minimal-risk-graph";

describe("organization isolation (in-memory model)", () => {
  it("keeps distinct organizationId and org-root node ids per tenant graph", () => {
    const orgA = "00000000-0000-4000-8000-0000000000a1";
    const orgB = "00000000-0000-4000-8000-0000000000b2";
    const ga = buildMinimalDeterministicGraph(orgA, "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa");
    const gb = buildMinimalDeterministicGraph(orgB, "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb");

    expect(ga.organizationId).toBe(orgA);
    expect(gb.organizationId).toBe(orgB);

    for (const n of ga.nodes) {
      if (n.kind === "organization") {
        expect(n.id).toBe(organizationNodeId(orgA));
      }
    }
    for (const n of gb.nodes) {
      if (n.kind === "organization") {
        expect(n.id).toBe(organizationNodeId(orgB));
      }
    }
  });

  it("recomputes isomorphic tenants with identical preparedness scores (structure-only)", () => {
    const orgA = "00000000-0000-4000-8000-0000000000c1";
    const orgB = "00000000-0000-4000-8000-0000000000c2";
    const ra = recomputeOrganizationalRiskAnalysis(
      buildMinimalDeterministicGraph(orgA, "cccccccc-cccc-4ccc-8ccc-cccccccccccc"),
    );
    const rb = recomputeOrganizationalRiskAnalysis(
      buildMinimalDeterministicGraph(orgB, "dddddddd-dddd-4ddd-8ddd-dddddddddddd"),
    );

    expect(ra.scores.preparedRiskIndex.overallScore).toBe(rb.scores.preparedRiskIndex.overallScore);
    expect(ra.scores.organizationalRiskIndex).toBe(rb.scores.organizationalRiskIndex);
    expect(ra.graph.organizationId).not.toBe(rb.graph.organizationId);
  });
});
