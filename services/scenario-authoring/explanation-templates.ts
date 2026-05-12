import type { NarrativeBlock } from "@/types/scenario-framework";

/**
 * Deterministic reusable narrative fragments — authors reference by id; nothing here is generated.
 */
const EXPLANATION_TEMPLATE_BLOCKS: Readonly<
  Record<string, readonly NarrativeBlock[]>
> = {
  "strain.coordination_queue": [
    {
      type: "text",
      value:
        "Parallel teams inherit the same verification and hand-off queues, so calendar loss compounds even when individual systems stay nominally available.",
    },
  ],
  "strain.vendor_calendar": [
    {
      type: "text",
      value:
        "External vendor cadence becomes the pacing item — internal teams wait on shared runbooks and status pages rather than local remediation alone.",
    },
  ],
  "strain.identity_fatigue": [
    {
      type: "text",
      value:
        "Identity resets and session hygiene consume senior operator attention, pulling capacity away from customer-visible delivery work.",
    },
  ],
  "recovery.stabilize_then_tune": [
    {
      type: "text",
      value:
        "Stabilization prioritizes restoring trustworthy access and data paths; tuning and hardening follow once throughput is predictable again.",
    },
  ],
};

export function listExplanationTemplateIds(): string[] {
  return Object.keys(EXPLANATION_TEMPLATE_BLOCKS).sort((a, b) => a.localeCompare(b));
}

export function expandNarrativeBlocks(blocks: readonly NarrativeBlock[]): NarrativeBlock[] {
  const out: NarrativeBlock[] = [];
  for (const b of blocks) {
    if (b.type === "template_ref") {
      const inner = EXPLANATION_TEMPLATE_BLOCKS[b.templateId];
      if (!inner) {
        out.push({
          type: "text",
          value: `[Unknown explanation template: ${b.templateId}]`,
        });
      } else {
        out.push(...expandNarrativeBlocks(inner));
      }
    } else if (b.type === "if_role_present") {
      out.push({
        type: "if_role_present",
        role: b.role,
        whenPresent: expandNarrativeBlocks(b.whenPresent),
        whenAbsent: expandNarrativeBlocks(b.whenAbsent),
      });
    } else {
      out.push(b);
    }
  }
  return out;
}
