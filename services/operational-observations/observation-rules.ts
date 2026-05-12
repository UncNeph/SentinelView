import { raw, type ObservationRuleContext } from "@/services/operational-observations/rule-context";
import {
  HUB_COUNT_COORD_PRESSURE,
  PRI_CHOKEPOINT_HOT,
  PRI_COMPLIANCE_ELEVATED,
  PRI_DEPENDENCY_HOT,
  PRI_PROPAGATION_TIGHT,
  PRI_PROPAGATION_WIDE,
  PRI_RECOVERY_GAP,
  PRI_REDUNDANCY_GAP_LOW,
  PRI_RESILIENCE_STRONG,
  PRI_VENDOR_HOT,
  PRI_WORKFLOW_FRAGILE,
  PRI_PRIV_FOR_PROP_COMBO,
  SIM_MAX_BLAST_HIGH,
  SIM_MEAN_STRAIN_ELEVATED,
  SIM_MIN_RUNS_FOR_AGG,
  USER_NODES_FOR_COORD,
} from "@/services/operational-observations/thresholds";

import type { OperationalObservation } from "@/types/operational-observations";

function o(
  partial: Omit<OperationalObservation, "priority"> & { priority: number },
): OperationalObservation {
  return { ...partial };
}

/**
 * Deterministic rule evaluation — order does not affect inclusion; bundle builder sorts and dedupes.
 */
export function collectObservationCandidates(ctx: ObservationRuleContext): OperationalObservation[] {
  const out: OperationalObservation[] = [];
  const prop = raw(ctx, "propagation_exposure");
  const dep = raw(ctx, "dependency_concentration");
  const choke = raw(ctx, "structural_chokepoints");
  const vendor = raw(ctx, "vendor_reliance");
  const recovery = raw(ctx, "recovery_confidence");
  const priv = raw(ctx, "privileged_access_concentration");
  const redGap = raw(ctx, "operational_redundancy");
  const resilience = raw(ctx, "resilience_posture");
  const wf = raw(ctx, "workflow_fragility");
  const compliance = raw(ctx, "compliance_amplification");

  if (ctx.exposure.privilegedAccessRisk === "high" && prop >= PRI_PRIV_FOR_PROP_COMBO) {
    out.push(
      o({
        id: "obs:privilege_propagation_depth",
        category: "privilege",
        statement:
          "Privileged access concentration widens how far dependency strain can travel in this model slice.",
        sources: [
          "exposure:privilegedAccessRisk=high",
          `pri:propagation_exposure=${prop}`,
          `graph:propagationMaxHops=${ctx.propagationMaxHops}`,
        ],
        priority: 92,
      }),
    );
  }

  if (ctx.exposure.privilegedAccessRisk === "high" && prop >= 46 && choke >= PRI_CHOKEPOINT_HOT) {
    out.push(
      o({
        id: "obs:privilege_chokepoint_compound",
        category: "privilege",
        statement:
          "Elevated privilege posture overlaps structural chokepoints — verification queues tend to stack at the same hubs.",
        sources: [
          "exposure:privilegedAccessRisk=high",
          `pri:propagation_exposure=${prop}`,
          `pri:structural_chokepoints=${choke}`,
        ],
        priority: 88,
      }),
    );
  }

  if (recovery >= PRI_RECOVERY_GAP && vendor >= PRI_VENDOR_HOT) {
    out.push(
      o({
        id: "obs:recovery_vendor_constraint",
        category: "vendor_recovery",
        statement:
          "Recovery confidence is constrained by modeled vendor reliance — restore sequencing may track external calendars.",
        sources: [`pri:recovery_confidence=${recovery}`, `pri:vendor_reliance=${vendor}`],
        priority: 90,
      }),
    );
  }

  if (ctx.exposure.highVendorConcentration && ctx.hubCount >= 2) {
    out.push(
      o({
        id: "obs:vendor_hub_coupling",
        category: "concentration",
        statement:
          "High vendor concentration overlaps modeled dependency hubs — shared pathways couple outage response work.",
        sources: [
          "exposure:highVendorConcentration=true",
          `graph:dependencyHubs=${ctx.hubCount}`,
        ],
        priority: 84,
      }),
    );
  }

  if (redGap <= PRI_REDUNDANCY_GAP_LOW && (wf >= PRI_WORKFLOW_FRAGILE || dep >= PRI_DEPENDENCY_HOT)) {
    out.push(
      o({
        id: "obs:redundancy_dampened_escalation",
        category: "resilience",
        statement:
          "Modeled pathway redundancy absorbed part of the escalation pressure visible in concentrated delivery paths.",
        sources: [
          `pri:operational_redundancy_gap=${redGap}`,
          `pri:workflow_fragility=${wf}`,
          `pri:dependency_concentration=${dep}`,
        ],
        priority: 82,
      }),
    );
  }

  if (ctx.hubCount >= HUB_COUNT_COORD_PRESSURE && ctx.userNodeCount >= USER_NODES_FOR_COORD) {
    out.push(
      o({
        id: "obs:shared_pathways_coordination",
        category: "coordination",
        statement:
          "Shared operational pathways through hubs increase coordination load when incidents touch workforce-facing nodes.",
        sources: [
          `graph:dependencyHubs=${ctx.hubCount}`,
          `graph:users=${ctx.userNodeCount}`,
        ],
        priority: 78,
      }),
    );
  }

  if (resilience <= PRI_RESILIENCE_STRONG && vendor >= PRI_VENDOR_HOT + 4) {
    out.push(
      o({
        id: "obs:resilience_trimmed_vendor",
        category: "resilience",
        statement:
          "Control and organizational resilience attributes trimmed vendor-driven amplification in the composite index.",
        sources: [`pri:resilience_posture=${resilience}`, `pri:vendor_reliance=${vendor}`],
        priority: 76,
      }),
    );
  }

  if (compliance >= PRI_COMPLIANCE_ELEVATED && wf >= PRI_WORKFLOW_FRAGILE) {
    out.push(
      o({
        id: "obs:compliance_parallel_workflow",
        category: "compliance_workflow",
        statement:
          "Compliance amplification runs alongside workflow fragility — assurance work can parallel delivery stress.",
        sources: [`pri:compliance_amplification=${compliance}`, `pri:workflow_fragility=${wf}`],
        priority: 74,
      }),
    );
  }

  if (prop <= PRI_PROPAGATION_TIGHT && ctx.systemNodeCount + ctx.workflowNodeCount >= 1) {
    out.push(
      o({
        id: "obs:propagation_envelope_tight",
        category: "propagation",
        statement:
          "Downstream propagation envelope is tight — validate that dependency edges reflect real hand-offs before inferring wide incidents.",
        sources: [`pri:propagation_exposure=${prop}`, `graph:systems=${ctx.systemNodeCount}`],
        priority: 62,
      }),
    );
  }

  if (prop >= PRI_PROPAGATION_WIDE) {
    out.push(
      o({
        id: "obs:propagation_envelope_wide",
        category: "propagation",
        statement:
          "Wide propagation envelope — local disruptions stress many modeled hand-offs within the configured hop budget.",
        sources: [`pri:propagation_exposure=${prop}`, `graph:propagationMaxHops=${ctx.propagationMaxHops}`],
        priority: 80,
      }),
    );
  }

  if (dep >= PRI_DEPENDENCY_HOT && choke >= PRI_CHOKEPOINT_HOT) {
    out.push(
      o({
        id: "obs:dependency_amplification",
        category: "amplification",
        statement:
          "Dependency concentration and chokepoints both read high — fan-in amplifies how quickly coordination debt spreads.",
        sources: [`pri:dependency_concentration=${dep}`, `pri:structural_chokepoints=${choke}`],
        priority: 86,
      }),
    );
  }

  if (ctx.amplificationNarrativeCount >= 2) {
    out.push(
      o({
        id: "obs:multi_axis_amplification",
        category: "amplification",
        statement:
          "Multiple preparedness dimensions crossed amplification thresholds — the portfolio shows correlated structural signals in this modeled slice.",
        sources: [`pri:amplificationNarrativeCount=${ctx.amplificationNarrativeCount}`],
        priority: 70,
      }),
    );
  }

  if (
    ctx.simulationStats &&
    ctx.simulationStats.count >= SIM_MIN_RUNS_FOR_AGG &&
    ctx.simulationStats.meanStrain >= SIM_MEAN_STRAIN_ELEVATED
  ) {
    out.push(
      o({
        id: "obs:simulation_strain_cluster",
        category: "strain",
        statement:
          "Scenario runs average elevated operational strain — modeled chains repeatedly load coordination-heavy paths.",
        sources: [
          `sim:count=${ctx.simulationStats.count}`,
          `sim:meanStrain=${ctx.simulationStats.meanStrain.toFixed(2)}`,
        ],
        priority: 72,
      }),
    );
  }

  if (
    ctx.simulationStats &&
    ctx.simulationStats.count >= SIM_MIN_RUNS_FOR_AGG &&
    ctx.simulationStats.maxBlast >= SIM_MAX_BLAST_HIGH
  ) {
    out.push(
      o({
        id: "obs:simulation_blast_ceiling",
        category: "strain",
        statement:
          "At least one scenario outcome exceeds the high-blast band — concentration or recovery gaps merit executive sequencing.",
        sources: [
          `sim:count=${ctx.simulationStats.count}`,
          `sim:maxBlast=${ctx.simulationStats.maxBlast}`,
        ],
        priority: 68,
      }),
    );
  }

  if (ctx.vendorNodeCount >= 4 && vendor < PRI_VENDOR_HOT - 6) {
    out.push(
      o({
        id: "obs:vendor_count_without_reliance_spike",
        category: "dependency",
        statement:
          "Several vendors are modeled with modest reliance scores — check whether critical paths omit the noisiest relationships.",
        sources: [`graph:vendors=${ctx.vendorNodeCount}`, `pri:vendor_reliance=${vendor}`],
        priority: 55,
      }),
    );
  }

  if (ctx.workflowNodeCount === 0 && ctx.systemNodeCount >= 2) {
    out.push(
      o({
        id: "obs:workflow_model_gap",
        category: "dependency",
        statement:
          "Systems are modeled without workflow hand-offs — escalation timing may look sharper than day-to-day operations.",
        sources: [`graph:workflows=0`, `graph:systems=${ctx.systemNodeCount}`],
        priority: 58,
      }),
    );
  }

  return out;
}
