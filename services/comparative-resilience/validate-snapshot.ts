import type { ResilienceComparableSnapshot } from "@/types/comparative-resilience";

const SUBJECT_KINDS = new Set([
  "organization",
  "business_unit",
  "time_period",
  "model_revision",
  "simulation_run_set",
  "organizational_structure",
]);

export type SnapshotValidationIssue = { path: string; message: string };

export function validateResilienceComparableSnapshot(
  value: unknown,
): { ok: true; snapshot: ResilienceComparableSnapshot } | { ok: false; issues: SnapshotValidationIssue[] } {
  const issues: SnapshotValidationIssue[] = [];
  if (!value || typeof value !== "object") {
    return { ok: false, issues: [{ path: "", message: "Snapshot must be an object." }] };
  }
  const s = value as Partial<ResilienceComparableSnapshot>;
  if (s.schemaVersion !== "1") {
    issues.push({ path: "schemaVersion", message: 'Only schemaVersion "1" is supported.' });
  }
  if (!s.subject || typeof s.subject !== "object") {
    issues.push({ path: "subject", message: "subject is required." });
  } else {
    const sub = s.subject as Record<string, unknown>;
    if (!SUBJECT_KINDS.has(String(sub.kind))) {
      issues.push({ path: "subject.kind", message: "Invalid subject.kind." });
    }
    if (!String(sub.id ?? "").trim()) {
      issues.push({ path: "subject.id", message: "subject.id is required." });
    }
    if (!String(sub.label ?? "").trim()) {
      issues.push({ path: "subject.label", message: "subject.label is required." });
    }
    if (!String(sub.capturedAt ?? "").trim()) {
      issues.push({ path: "subject.capturedAt", message: "subject.capturedAt ISO string is required." });
    }
  }
  if (!String(s.organizationId ?? "").trim()) {
    issues.push({ path: "organizationId", message: "organizationId is required." });
  }
  if (!s.scoring || typeof s.scoring !== "object") {
    issues.push({ path: "scoring", message: "scoring block is required." });
  }
  if (!Array.isArray(s.scenarios)) {
    issues.push({ path: "scenarios", message: "scenarios array is required." });
  }
  return issues.length ? { ok: false, issues } : { ok: true, snapshot: s as ResilienceComparableSnapshot };
}
