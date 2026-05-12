/**
 * Signal thresholds for observation rules — tuned for executive scan, not statistical fitting.
 * Documented here so product and engineering can adjust in one place.
 */

/** Prepared Risk raw score — propagation envelope considered wide */
export const PRI_PROPAGATION_WIDE = 58;

/** Prepared Risk raw score — propagation envelope considered tight */
export const PRI_PROPAGATION_TIGHT = 32;

/** Prepared Risk raw — dependency concentration “hot” */
export const PRI_DEPENDENCY_HOT = 54;

/** Prepared Risk raw — structural chokepoints elevated */
export const PRI_CHOKEPOINT_HOT = 54;

/** Prepared Risk raw — vendor reliance elevated */
export const PRI_VENDOR_HOT = 48;

/** Prepared Risk raw — recovery confidence gap material */
export const PRI_RECOVERY_GAP = 50;

/** Prepared Risk raw — privileged concentration with propagation combo */
export const PRI_PRIV_FOR_PROP_COMBO = 50;

/** Prepared Risk raw — workflow fragility pressure */
export const PRI_WORKFLOW_FRAGILE = 50;

/** Operational redundancy gap score — low means more modeled redundancy (dampening signal) */
export const PRI_REDUNDANCY_GAP_LOW = 38;

/** Resilience posture stress score — low means stronger modeled posture vs peers in index */
export const PRI_RESILIENCE_STRONG = 44;

/** Compliance amplification alongside delivery stress */
export const PRI_COMPLIANCE_ELEVATED = 54;

/** Simulation aggregates */
export const SIM_MEAN_STRAIN_ELEVATED = 2.75;
export const SIM_MAX_BLAST_HIGH = 70;
export const SIM_MIN_RUNS_FOR_AGG = 2;

/** Hub / pathway coordination */
export const HUB_COUNT_COORD_PRESSURE = 3;
export const USER_NODES_FOR_COORD = 2;
