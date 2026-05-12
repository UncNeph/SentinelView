import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";

import { compareResilienceSnapshots } from "@/services/comparative-resilience/compare-snapshots";
import { computeOperationalPropagation } from "@/services/simulation-engine/operational-propagation/run-operational-propagation";
import { runAllScenarioSimulationsWithAnalysis } from "@/services/simulation-engine/run-simulation";
import { buildSimulationContext } from "@/services/simulation-engine/context";
import { recomputeOrganizationalRiskAnalysis } from "@/services/risk-engine/recompute-analysis";

import {
  assertSnapshotsWouldBeRejectedByTenantGate,
  buildMinimalComparableSnapshot,
} from "../fixtures/minimal-comparable-snapshot";
import { buildMinimalDeterministicGraph } from "../fixtures/minimal-risk-graph";

describe("determinism & propagation stability", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-05-11T14:00:00.000Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("propagation prep is stable across repeated builds", () => {
    const graph = buildMinimalDeterministicGraph("00000000-0000-4000-8000-00000000aa01");
    const a = recomputeOrganizationalRiskAnalysis(graph).propagation;
    const b = recomputeOrganizationalRiskAnalysis(graph).propagation;
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });

  it("operational propagation is bitwise-stable for identical context and seeds", () => {
    const graph = buildMinimalDeterministicGraph("00000000-0000-4000-8000-00000000aa02");
    const analysis = recomputeOrganizationalRiskAnalysis(graph);
    const ctx = buildSimulationContext(analysis);
    const seeds = [ctx.derived.userNodes[0]!.id].sort();
    const p1 = computeOperationalPropagation(ctx, seeds);
    const p2 = computeOperationalPropagation(ctx, seeds);
    expect(JSON.stringify(p1)).toBe(JSON.stringify(p2));
  });

  it("preparedness scoring is stable across repeated recomputes", () => {
    const graph = buildMinimalDeterministicGraph("00000000-0000-4000-8000-00000000aa03");
    const s1 = recomputeOrganizationalRiskAnalysis(graph).scores.preparedRiskIndex;
    const s2 = recomputeOrganizationalRiskAnalysis(graph).scores.preparedRiskIndex;
    expect(JSON.stringify(s1)).toBe(JSON.stringify(s2));
  });

  it("simulation suite output is stable (sorted results, frozen clock)", () => {
    const graph = buildMinimalDeterministicGraph("00000000-0000-4000-8000-00000000aa04");
    const analysis = recomputeOrganizationalRiskAnalysis(graph);
    const b1 = runAllScenarioSimulationsWithAnalysis(analysis);
    const b2 = runAllScenarioSimulationsWithAnalysis(analysis);
    expect(JSON.stringify(b1)).toBe(JSON.stringify(b2));
  });

  it("comparative snapshot diff is stable for fixed inputs", () => {
    const org = "00000000-0000-4000-8000-00000000aa05";
    const baseline = buildMinimalComparableSnapshot(org, "Baseline");
    const current: typeof baseline = {
      ...baseline,
      subject: { ...baseline.subject, label: "Current" },
      scoring: {
        ...baseline.scoring,
        organizationalRiskIndex: 48,
        preparedRiskOverall: 48,
        subcategoryRaws: {
          ...baseline.scoring.subcategoryRaws,
          propagation_exposure: 28,
        },
        subcategoryWeighted: { ...baseline.scoring.subcategoryWeighted },
      },
    };
    const c1 = compareResilienceSnapshots(baseline, current);
    const c2 = compareResilienceSnapshots(baseline, current);
    expect(JSON.stringify(c1)).toBe(JSON.stringify(c2));
  });
});

describe("API tenant boundary (compare route semantics)", () => {
  it("flags cross-tenant snapshot pairs the API must reject", () => {
    const sessionOrg = "00000000-0000-4000-8000-00000000cc01";
    const otherOrg = "00000000-0000-4000-8000-00000000cc02";
    expect(
      assertSnapshotsWouldBeRejectedByTenantGate({
        sessionOrgId: sessionOrg,
        baselineOrgId: sessionOrg,
        currentOrgId: otherOrg,
      }),
    ).toBe(true);
    expect(
      assertSnapshotsWouldBeRejectedByTenantGate({
        sessionOrgId: sessionOrg,
        baselineOrgId: sessionOrg,
        currentOrgId: sessionOrg,
      }),
    ).toBe(false);
  });
});
