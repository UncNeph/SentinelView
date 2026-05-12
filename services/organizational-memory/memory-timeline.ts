import { compareResilienceSnapshots } from "@/services/comparative-resilience/compare-snapshots";

import type {
  OrganizationMemoryEntryRow,
  OrganizationMemoryTimelineEvent,
  OrganizationMemoryTimelineEventKind,
  OrganizationMemoryTimelineSegment,
} from "@/types/organizational-memory";
import type { ResilienceComparisonResult } from "@/types/comparative-resilience";

function classifySummaryId(summaryId: string): OrganizationMemoryTimelineEventKind {
  if (summaryId.includes("blast")) return "simulation_mean_blast_shift";
  if (summaryId.includes("privilege")) return "privilege_bucket_change";
  if (summaryId.includes("recovery")) return "recovery_confidence_shift";
  if (summaryId.includes("vendor") || summaryId.includes("hub")) return "concentration_shift";
  return "index_shift";
}

function eventsFromComparison(
  prev: OrganizationMemoryEntryRow,
  curr: OrganizationMemoryEntryRow,
  cmp: ResilienceComparisonResult,
): OrganizationMemoryTimelineEvent[] {
  const events: OrganizationMemoryTimelineEvent[] = [];
  const di = cmp.posture.organizationalRiskIndex;
  if (di.interpretation !== "unchanged") {
    events.push({
      id: `${curr.id}:org_index`,
      kind: "index_shift",
      text: `Organizational risk index moved ${di.baseline} → ${di.current} (${di.interpretation} on a 0–100 modeled scale).`,
      sources: ["scores:organizationalRiskIndex", ...di.sources],
      fromEntryId: prev.id,
      toEntryId: curr.id,
    });
  }

  const pr = cmp.concentration.privilegedAccessRisk;
  if (pr.interpretation !== "unchanged") {
    events.push({
      id: `${curr.id}:privilege`,
      kind: "privilege_bucket_change",
      text: `Privileged access risk classification moved ${pr.baseline} → ${pr.current}.`,
      sources: [...pr.sources],
      fromEntryId: prev.id,
      toEntryId: curr.id,
    });
  }

  const hub = cmp.concentration.dependencyHubCount;
  if (hub.interpretation !== "unchanged" && Math.abs(hub.absoluteDelta) >= 1) {
    events.push({
      id: `${curr.id}:hubs`,
      kind: "concentration_shift",
      text: `Dependency hub count moved ${hub.baseline} → ${hub.current}.`,
      sources: [...hub.sources],
      fromEntryId: prev.id,
      toEntryId: curr.id,
    });
  }

  const rc = cmp.recoveryConfidence.recoveryConfidenceRaw;
  if (rc.interpretation !== "unchanged") {
    events.push({
      id: `${curr.id}:recovery_raw`,
      kind: "recovery_confidence_shift",
      text: `Recovery confidence raw sub-score moved ${rc.baseline} → ${rc.current} (${rc.interpretation}).`,
      sources: [...rc.sources],
      fromEntryId: prev.id,
      toEntryId: curr.id,
    });
  }

  const blast = cmp.strain.meanStrainIndex;
  if (blast.interpretation !== "unchanged" && Math.abs(blast.absoluteDelta) >= 0.05) {
    events.push({
      id: `${curr.id}:mean_strain`,
      kind: "strain_shift",
      text: `Mean operational strain index moved ${blast.baseline} → ${blast.current} on the 0–5 scale.`,
      sources: [...blast.sources],
      fromEntryId: prev.id,
      toEntryId: curr.id,
    });
  }

  const graphPrev = prev.payload.dependencyDigest;
  const graphCurr = curr.payload.dependencyDigest;
  if (prev.payload.remediationFingerprint.hash !== curr.payload.remediationFingerprint.hash) {
    events.push({
      id: `${curr.id}:remediation_fp`,
      kind: "remediation_fingerprint_change",
      text: "Top remediation fingerprint changed between captures — ranked stabilization themes shifted in the simulation bundle.",
      sources: [
        `memory:remediationFingerprint:${prev.payload.remediationFingerprint.hash}`,
        `memory:remediationFingerprint:${curr.payload.remediationFingerprint.hash}`,
      ],
      fromEntryId: prev.id,
      toEntryId: curr.id,
    });
  }

  if (
    graphPrev.nodeCount !== graphCurr.nodeCount ||
    graphPrev.edgeCount !== graphCurr.edgeCount
  ) {
    events.push({
      id: `${curr.id}:graph_shape`,
      kind: "graph_shape_change",
      text: `Graph shape shifted (nodes ${graphPrev.nodeCount} → ${graphCurr.nodeCount}; edges ${graphPrev.edgeCount} → ${graphCurr.edgeCount}).`,
      sources: ["memory:dependencyDigest"],
      fromEntryId: prev.id,
      toEntryId: curr.id,
    });
  }

  for (const s of cmp.executiveChangeSummaries.slice(0, 6)) {
    events.push({
      id: `${curr.id}:${s.id}`,
      kind: classifySummaryId(s.id),
      text: s.text,
      sources: s.sources,
      fromEntryId: prev.id,
      toEntryId: curr.id,
    });
  }

  return events.sort((a, b) => a.id.localeCompare(b.id));
}

/**
 * Builds pairwise segments from **time-ascending** memory entries (oldest → newest).
 */
export function buildOrganizationMemoryTimeline(
  entriesAscending: readonly OrganizationMemoryEntryRow[],
): readonly OrganizationMemoryTimelineSegment[] {
  if (entriesAscending.length < 2) return [];
  const segments: OrganizationMemoryTimelineSegment[] = [];
  for (let i = 1; i < entriesAscending.length; i += 1) {
    const prev = entriesAscending[i - 1]!;
    const curr = entriesAscending[i]!;
    const cmp = compareResilienceSnapshots(
      prev.payload.resilienceSnapshot,
      curr.payload.resilienceSnapshot,
    );
    segments.push({
      fromCapturedAt: prev.captured_at,
      toCapturedAt: curr.captured_at,
      fromEntryId: prev.id,
      toEntryId: curr.id,
      events: eventsFromComparison(prev, curr, cmp),
    });
  }
  return segments;
}
