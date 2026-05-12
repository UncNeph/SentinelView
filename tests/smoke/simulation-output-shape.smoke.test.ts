import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";

import { validateResilienceComparableSnapshot } from "@/services/comparative-resilience/validate-snapshot";
import { runAllScenarioSimulationsWithAnalysis } from "@/services/simulation-engine/run-simulation";
import { recomputeOrganizationalRiskAnalysis } from "@/services/risk-engine/recompute-analysis";

import { buildMinimalComparableSnapshot } from "../fixtures/minimal-comparable-snapshot";
import { buildMinimalDeterministicGraph } from "../fixtures/minimal-risk-graph";

const REQUIRED_RESULT_KEYS = [
  "schemaVersion",
  "scenarioId",
  "title",
  "category",
  "organizationId",
  "runAt",
  "applicabilityNarrative",
  "weaknesses",
  "escalation",
  "impact",
  "cascading",
  "blastRadius",
  "operationalPropagation",
  "remediations",
  "executiveSummary",
] as const;

describe("simulation output integrity", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-05-11T15:30:00.000Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("each successful scenario result exposes the explainability contract", () => {
    const graph = buildMinimalDeterministicGraph("00000000-0000-4000-8000-00000000dd01");
    const analysis = recomputeOrganizationalRiskAnalysis(graph);
    const bundle = runAllScenarioSimulationsWithAnalysis(analysis);

    for (const r of bundle.results) {
      expect(r.schemaVersion).toBe("1");
      expect(r.organizationId).toBe(graph.organizationId);
      for (const k of REQUIRED_RESULT_KEYS) {
        expect(r).toHaveProperty(k);
      }
      expect(Array.isArray(r.escalation)).toBe(true);
      expect(Array.isArray(r.remediations)).toBe(true);
      expect(typeof r.executiveSummary).toBe("string");
      expect(r.executiveSummary.length).toBeGreaterThan(20);
      expect(r.operationalPropagation).toHaveProperty("blastRadius");
      expect(r.operationalPropagation).toHaveProperty("explanation");
    }
  });
});

describe("snapshot validation (authorization-adjacent)", () => {
  it("rejects non-objects before any tenant logic runs", () => {
    expect(validateResilienceComparableSnapshot(null).ok).toBe(false);
    expect(validateResilienceComparableSnapshot("x").ok).toBe(false);
  });

  it("requires organizationId on comparable snapshots", () => {
    const bad = { schemaVersion: "1", subject: { kind: "organization", id: "x", label: "L", capturedAt: "t" } };
    const r = validateResilienceComparableSnapshot(bad);
    expect(r.ok).toBe(false);
  });

  it("accepts the smoke minimal comparable snapshot fixture", () => {
    const snap = buildMinimalComparableSnapshot("00000000-0000-4000-8000-00000000ee01", "Fixture");
    const r = validateResilienceComparableSnapshot(snap);
    expect(r.ok).toBe(true);
  });
});
