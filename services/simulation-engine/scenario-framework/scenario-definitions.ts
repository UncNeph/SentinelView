import type { OperationalScenarioDefinition } from "@/types/scenario-framework";

const propagationStandard: OperationalScenarioDefinition["propagation"] = {
  profile: "graph_dependency_propagation",
  summary:
    "Propagation follows modeled operational dependencies (depends_on, connectivity, access, impact edges) with hop limits — structural strain, not adversarial pathing.",
};

const blastDefault: OperationalScenarioDefinition["blastWeighting"] = {
  useEngineDefault: true,
  notes: [
    "Blast radius uses the shared propagation engine on scenario seeds — coverage, strain index, critical systems, and concentration posture combine deterministically.",
  ],
};

export const phishingCompromiseDefinition: OperationalScenarioDefinition = {
  schemaVersion: "1",
  id: "phishing-compromise",
  title: "Phishing-led credential compromise",
  category: "security",
  description:
    "Models how a credible phishing incident moves from inbox to identity misuse and operational drag.",
  applicability: {
    mode: "all",
    rules: [
      {
        kind: "min_modeled_users",
        min: 1,
        passNarrative:
          "Workforce access exists; phishing remains a common initial vector for SMB operational disruption.",
        failNarrative: "No workforce nodes are modeled yet, so a phishing chain cannot be anchored.",
      },
    ],
  },
  originPoints: [{ kind: "user_seeds_weak_or_pool", max: 3 }],
  propagation: {
    ...propagationStandard,
    engineHints: {
      catalogLabel: "phishing_credential_chain",
      depthNarrativeStyle: "standard",
    },
  },
  amplificationRules: [
    {
      id: "coordination_amplification",
      family: "coordination_load",
      emphasis: "high",
      executionNote:
        "Credential churn concentrates verification work on identity and finance bridges.",
    },
  ],
  escalationStages: [
    {
      order: 1,
      title: "Targeted credential capture",
      mechanism: "credential_compromise",
      narrative: [
        {
          type: "text",
          value:
            "A plausible message routes a small number of users through a malicious link or attachment, harvesting session or password material.",
        },
      ],
      affected: { type: "seeds" },
    },
    {
      order: 2,
      title: "Identity channel misuse",
      mechanism: "lateral_movement",
      narrative: [
        {
          type: "if_role_present",
          role: { role: "identity_system" },
          whenPresent: [
            { type: "text", value: "Recovered credentials stress " },
            { type: "label_list", roles: [{ role: "identity_system" }], suffix: " because that channel gates downstream applications." },
          ],
          whenAbsent: [
            {
              type: "text",
              value:
                "Without a modeled identity backbone, privileged access paths are harder to trust uniformly during recovery.",
            },
          ],
        },
      ],
      affected: { type: "identity_or_seeds" },
    },
    {
      order: 3,
      title: "Finance and fulfillment friction",
      mechanism: "service_degradation",
      narrative: [
        {
          type: "text",
          value:
            "Operational teams stall when finance or customer-facing systems cannot be trusted during incident response; if those archetypes are absent, teams pause high-value transactions until accounts are verified.",
        },
      ],
      affected: {
        type: "roles",
        roles: [{ role: "finance_system" }, { role: "customer_facing_system" }],
      },
    },
    {
      order: 4,
      title: "Customer-visible delays",
      mechanism: "service_degradation",
      narrative: [
        {
          type: "text",
          value:
            "Queues grow while credentials are reset; executives spend time on comms instead of delivery work.",
        },
      ],
      affected: { type: "roles", roles: [{ role: "workflow_slice", count: 2 }] },
    },
  ],
  operationalStrainCategories: [
    "identity_dependency",
    "coordination_load",
    "delivery_drag",
    "revenue_timing",
  ],
  resilienceModifiers: [{ id: "weak_identity_posture", when: "weak_identity_posture", stressFactor: 1.15 }],
  blastWeighting: blastDefault,
  recoveryPathways: [
    {
      id: "identity_reset",
      title: "Identity reset and session hygiene",
      description: "Credential resets and shorter sessions reduce parallel misuse while work continues cautiously.",
      relatedRoles: [{ role: "identity_system" }, { role: "seeds" }],
    },
  ],
  recoveryAssumptions: [
    {
      id: "ra_identity_reset",
      pathwayIds: ["identity_reset"],
      rtoClass: "day_to_days",
      rpoClass: "minimal",
      narrative:
        "Assumes most staff identity recovery completes within a multi-day window while critical paths stay gated.",
    },
  ],
  scoringHooks: [
    { id: "compile_stress_seeds", phase: "compile", kind: "stress_times_seed_count" },
    { id: "post_blast", phase: "post_propagation", kind: "blast_score" },
  ],
  playbackCompatibility: {
    phasePriority: [
      "origin",
      "expansion",
      "strain_accumulation",
      "dependency_escalation",
      "resilience_dampening",
      "blast_radius",
      "leadership_coordination",
      "recovery_stabilization",
    ],
    phaseCaptions: {
      origin: "Anchors on workforce entry points",
    },
  },
  mitigationOpportunities: [
    {
      title: "Tighten MFA enforcement on exposed SaaS and remote access",
      rationale: "Reduces the conversion rate from phish to usable access.",
      category: "identity",
      targetRoles: [{ role: "identity_system" }, { role: "seeds" }],
      priorityScore: 88,
    },
    {
      title: "Run an executive-backed phishing rehearsal with clear reporting paths",
      rationale: "Builds muscle memory without relying on fear-based messaging.",
      category: "governance",
      targetRoles: [{ role: "seeds" }],
      priorityScore: 72,
    },
    {
      title: "Shorten session lifetimes for high-risk applications during incidents",
      rationale: "Limits lateral movement time when credentials are questioned.",
      category: "identity",
      targetRoles: [{ role: "identity_system" }],
      priorityScore: 64,
    },
  ],
  leadership: {
    headline:
      "A phishing incident converts into operational delay when identity channels and revenue workflows cannot be trusted for a short window.",
    closing:
      "The cost is mostly coordination, customer patience, and leadership attention — not exotic malware.",
  },
  impact: {
    base: { operations: 3.4, revenue: 2.6, compliance: 2.2, recovery: 2.8 },
    stressFactorBase: 1.0,
  },
};

export const ransomwareEscalationDefinition: OperationalScenarioDefinition = {
  schemaVersion: "1",
  id: "ransomware-escalation",
  title: "Ransomware-style encryption and recovery stress",
  category: "security",
  description:
    "Stress-tests how encryption or destructive events propagate across modeled systems and vendors — framed as recovery and coordination disruption.",
  applicability: {
    mode: "all",
    rules: [
      {
        kind: "has_identity_or_erp_or_backup_stress",
        passNarrative:
          "Encryption-style scenarios are plausible whenever identity or ERP paths are critical and recovery is not fully proven.",
        failNarrative:
          "Add at least one critical system archetype or clarify backup posture to anchor a recovery-heavy disruption narrative.",
      },
    ],
  },
  originPoints: [{ kind: "identity_erp_org_union_users" }],
  propagation: propagationStandard,
  escalationStages: [
    {
      order: 1,
      title: "Initial foothold via user endpoint",
      mechanism: "credential_compromise",
      narrative: [
        {
          type: "text",
          value:
            "A compromised workstation or remote session provides leverage to query file shares and SaaS admin surfaces.",
        },
      ],
      affected: { type: "roles", roles: [{ role: "seeds" }] },
    },
    {
      order: 2,
      title: "Propagation across shared infrastructure",
      mechanism: "lateral_movement",
      narrative: [
        {
          type: "text",
          value:
            "Shared identities and network paths move disruption toward backbone systems that many teams rely on.",
        },
      ],
      affected: {
        type: "union",
        parts: [
          { type: "roles", roles: [{ role: "seeds" }] },
          { type: "roles", roles: [{ role: "identity_system" }, { role: "erp_system" }] },
        ],
      },
    },
    {
      order: 3,
      title: "Operational pause and vendor coordination",
      mechanism: "vendor_dependency",
      narrative: [
        {
          type: "label_list",
          roles: [{ role: "vendor_top_blast", count: 2 }],
          prefix: "Recovery involves coordinated restores with ",
          suffix: " — timelines extend when runbooks are informal.",
          emptyFallback:
            "Recovery teams coordinate restores while validating data integrity — timelines stretch when runbooks are informal.",
        },
      ],
      affected: { type: "roles", roles: [{ role: "vendor_top_blast", count: 2 }] },
    },
    {
      order: 4,
      title: "Backup and crisis leadership load",
      mechanism: "recovery_stress",
      narrative: [
        {
          type: "text",
          value:
            "Restoration confidence varies with backup proof; leadership absorbs cash-flow and customer messaging decisions under time pressure.",
        },
      ],
      affected: {
        type: "union",
        parts: [{ type: "roles", roles: [{ role: "organization" }] }, { type: "seeds" }],
      },
    },
  ],
  operationalStrainCategories: [
    "recovery_uncertainty",
    "vendor_concentration",
    "coordination_load",
    "delivery_drag",
  ],
  resilienceModifiers: [{ id: "backup_fragility", when: "backup_fragility_high", stressFactor: 1.2 }],
  blastWeighting: blastDefault,
  recoveryPathways: [
    {
      id: "restore_proof",
      title: "Prove restores for backbone systems",
      description: "End-to-end restores shorten decision cycles during crises.",
      relatedRoles: [{ role: "erp_system" }, { role: "identity_system" }],
    },
  ],
  mitigationOpportunities: [
    {
      title: "Prove end-to-end restores for ERP and identity dependencies",
      rationale: "Shortens decision cycles during a crisis and reduces ransom leverage.",
      category: "resilience",
      targetRoles: [{ role: "erp_system" }, { role: "identity_system" }],
      priorityScore: 92,
    },
    {
      title: "Segment admin paths from everyday user access",
      rationale: "Limits blast radius without blocking legitimate work.",
      category: "access",
      targetRoles: [{ role: "identity_system" }],
      priorityScore: 84,
    },
    {
      title: "Pre-negotiate support tiers with critical vendors",
      rationale: "Reduces calendar time when external dependencies are on the critical path.",
      category: "vendor",
      targetRoles: [{ role: "vendor_top_blast", count: 2 }],
      priorityScore: 70,
    },
  ],
  leadership: {
    headline:
      "Ransomware-style scenarios become business crises when recovery is uncertain and leadership attention is the bottleneck.",
    closing: "Material impact is driven by downtime and cash timing — not technical novelty.",
  },
  impact: {
    base: { operations: 4.2, revenue: 3.6, compliance: 3.0, recovery: 4.5 },
    stressFactorBase: 1.05,
  },
};

export const weakMfaExposureDefinition: OperationalScenarioDefinition = {
  schemaVersion: "1",
  id: "weak-mfa-exposure",
  title: "Weak MFA exposure",
  category: "security",
  description: "Isolates how gaps in MFA enforcement expand everyday credential risk.",
  applicability: {
    mode: "all",
    rules: [
      {
        kind: "weakness_any_or_identity_posture",
        weaknessKeys: ["weak_mfa_surface"],
        orWeakIdentityPosture: true,
        passNarrative:
          "MFA inconsistency increases the odds that a single mistake becomes durable access.",
        failNarrative: "MFA posture appears broadly aligned with the modeled baseline.",
      },
    ],
  },
  originPoints: [{ kind: "user_seeds_weak_or_pool", max: 3 }],
  propagation: propagationStandard,
  escalationStages: [
    {
      order: 1,
      title: "Single-factor success for a privileged user",
      mechanism: "credential_compromise",
      narrative: [
        {
          type: "text",
          value:
            "A reused password or intercepted OTP grants durable access because secondary factors are absent or optional.",
        },
      ],
      affected: { type: "seeds" },
    },
    {
      order: 2,
      title: "Silent expansion across SaaS admin surfaces",
      mechanism: "privilege_abuse",
      narrative: [
        {
          type: "if_role_present",
          role: { role: "identity_system" },
          whenPresent: [
            { type: "text", value: "Administrative consoles behind " },
            { type: "label_list", roles: [{ role: "identity_system" }], suffix: " trust the same weak factors." },
          ],
          whenAbsent: [
            {
              type: "text",
              value:
                "Administrative consoles trust the same weak factors because identity is fragmented.",
            },
          ],
        },
      ],
      affected: { type: "identity_or_seeds" },
    },
    {
      order: 3,
      title: "Sustained misuse before detection",
      mechanism: "governance_gap",
      narrative: [
        {
          type: "text",
          value:
            "Absent strong session signals, misuse resembles normal admin activity for hours or days.",
        },
      ],
      affected: { type: "privileged_or_seeds" },
    },
  ],
  operationalStrainCategories: ["identity_dependency", "assurance_load", "governance_friction"],
  resilienceModifiers: [],
  blastWeighting: blastDefault,
  recoveryPathways: [
    {
      id: "mfa_hardening",
      title: "Phishing-resistant MFA for administrators",
      description: "Narrows the window where single-factor mistakes become durable control.",
      relatedRoles: [{ role: "identity_system" }],
    },
  ],
  mitigationOpportunities: [
    {
      title: "Enforce phishing-resistant MFA for administrators",
      rationale: "Shrinks the class of attacks that convert to privileged control.",
      category: "identity",
      targetRoles: [{ role: "identity_system" }, { role: "seeds" }],
      priorityScore: 90,
    },
    {
      title: "Remove shared break-glass accounts where possible",
      rationale: "Reduces anonymous privileged activity that is hard to audit.",
      category: "access",
      targetRoles: [{ role: "privileged_access" }],
      priorityScore: 78,
    },
  ],
  leadership: {
    headline:
      "Weak MFA turns small mistakes into sustained access because recovery depends on human detection.",
    closing: "The remediation theme is crisp standards, not more alerts.",
  },
  impact: {
    base: { operations: 2.4, revenue: 1.8, compliance: 2.6, recovery: 2.0 },
    stressFactorBase: 1.1,
  },
};

export const vendorOutageDefinition: OperationalScenarioDefinition = {
  schemaVersion: "1",
  id: "vendor-outage",
  title: "Critical vendor outage",
  category: "operational",
  description: "Models how an external provider pause propagates into internal workflows.",
  applicability: {
    mode: "all",
    rules: [
      {
        kind: "has_modeled_vendor",
        passNarrative:
          "Vendor incidents remain one of the fastest paths from external noise to internal delivery stops.",
        failNarrative: "Model vendor dependencies to simulate external concentration risk.",
      },
    ],
  },
  originPoints: [{ kind: "vendor_top_blast", count: 2 }],
  propagation: propagationStandard,
  escalationStages: [
    {
      order: 1,
      title: "Provider degradation or maintenance overrun",
      mechanism: "vendor_dependency",
      narrative: [
        {
          type: "text",
          value:
            "A SaaS or cloud dependency enters a sustained incident window — APIs slow or fail altogether.",
        },
      ],
      affected: { type: "roles", roles: [{ role: "vendor_top_blast", count: 2 }] },
    },
    {
      order: 2,
      title: "Downstream workflow starvation",
      mechanism: "service_degradation",
      narrative: [
        {
          type: "label_list",
          roles: [{ role: "workflow_slice", count: 3 }],
          prefix: "Teams waiting on ",
          suffix: " cannot complete customer or cash tasks that depended on the vendor SLA.",
          emptyFallback:
            "Downstream teams cannot complete customer or cash tasks that depended on the vendor's SLA.",
        },
      ],
      affected: { type: "roles", roles: [{ role: "workflow_slice", count: 3 }] },
    },
    {
      order: 3,
      title: "Manual workaround load",
      mechanism: "service_degradation",
      narrative: [
        {
          type: "text",
          value:
            "Leaders reassign staff to spreadsheets and phone calls — error rates and overtime climb.",
        },
      ],
      affected: { type: "roles", roles: [{ role: "organization" }] },
    },
  ],
  operationalStrainCategories: ["vendor_concentration", "delivery_drag", "coordination_load"],
  resilienceModifiers: [{ id: "vendor_concentration", when: "high_vendor_concentration", stressFactor: 1.18 }],
  blastWeighting: blastDefault,
  recoveryPathways: [
    {
      id: "failover_paths",
      title: "Failover paths for revenue-critical vendors",
      description: "Honest hours-to-recover estimates reduce leadership thrash.",
      relatedRoles: [{ role: "vendor_top_blast", count: 2 }],
    },
  ],
  mitigationOpportunities: [
    {
      title: "Document failover paths for the top two revenue-critical vendors",
      rationale: "Gives leaders an honest hours-to-recover estimate.",
      category: "vendor",
      targetRoles: [{ role: "vendor_top_blast", count: 2 }],
      priorityScore: 86,
    },
    {
      title: "Diversify or buffer the highest blast-radius vendor relationship",
      rationale: "Reduces single-provider choke points.",
      category: "vendor",
      targetRoles: [{ role: "vendor_top_blast", count: 1 }],
      priorityScore: 74,
    },
  ],
  leadership: {
    headline:
      "Vendor outages convert into internal labor shocks because workarounds are expensive and fragile.",
    closing:
      "The mitigation story is operational redundancy and crisp comms — not more monitoring feeds.",
  },
  impact: {
    base: { operations: 3.9, revenue: 3.2, compliance: 1.8, recovery: 2.6 },
    stressFactorBase: 1.0,
  },
};

export const backupFailureDefinition: OperationalScenarioDefinition = {
  schemaVersion: "1",
  id: "backup-failure",
  title: "Backup or restore validation failure",
  category: "operational",
  description: "Tests how uncertain restores lengthen incidents that already stress leadership.",
  applicability: {
    mode: "all",
    rules: [
      {
        kind: "backup_stress_or_weakness",
        weaknessKeys: ["backup_and_recovery_fragility"],
        passNarrative:
          "When restores are unproven, every serious incident inherits extra calendar time and ambiguity.",
        failNarrative: "Backup posture appears strong enough that this scenario offers limited new insight.",
      },
    ],
  },
  originPoints: [{ kind: "org_and_data_platform" }],
  propagation: propagationStandard,
  escalationStages: [
    {
      order: 1,
      title: "Assumed-good backups fail a spot validation",
      mechanism: "recovery_stress",
      narrative: [
        {
          type: "text",
          value:
            "A drill or live incident reveals missing objects, bad credentials, or slow transfer rates.",
        },
      ],
      affected: { type: "roles", roles: [{ role: "organization" }, { role: "data_platform" }] },
    },
    {
      order: 2,
      title: "Leadership debates parallel rebuild versus continued restore attempts",
      mechanism: "governance_gap",
      narrative: [
        {
          type: "text",
          value:
            "Cash and customer commitments drive disagreement — legal and finance join the war room.",
        },
      ],
      affected: { type: "roles", roles: [{ role: "organization" }] },
    },
    {
      order: 3,
      title: "Compliance and customer evidence requests stack up",
      mechanism: "data_impact",
      narrative: [
        {
          type: "text",
          value:
            "Without credible restore evidence, assurance questions linger externally.",
        },
      ],
      affected: { type: "roles", roles: [{ role: "compliance_obligations_all" }] },
    },
  ],
  operationalStrainCategories: ["recovery_uncertainty", "assurance_load", "governance_friction"],
  resilienceModifiers: [{ id: "backup_fragility", when: "backup_fragility_high", stressFactor: 1.25 }],
  blastWeighting: blastDefault,
  recoveryPathways: [
    {
      id: "restore_drills",
      title: "Quarterly restore drills with data owners",
      description: "Builds confidence and surfaces gaps before a crisis.",
      relatedRoles: [{ role: "organization" }, { role: "data_platform" }],
    },
  ],
  mitigationOpportunities: [
    {
      title: "Schedule quarterly restore drills that include data owners as approvers",
      rationale: "Builds confidence and surfaces gaps before a crisis.",
      category: "resilience",
      targetRoles: [{ role: "organization" }, { role: "data_platform" }],
      priorityScore: 91,
    },
    {
      title: "Align backup scope with the modeled critical system archetypes",
      rationale: "Prevents silent gaps between what leadership thinks is protected and reality.",
      category: "resilience",
      targetRoles: [{ role: "erp_system" }, { role: "data_platform" }],
      priorityScore: 80,
    },
  ],
  leadership: {
    headline:
      "Backup failures are leadership problems because they convert technical ambiguity into cash and customer risk.",
    closing: "Invest in proof, not promises — exercised restores are the credible signal.",
  },
  impact: {
    base: { operations: 3.1, revenue: 2.4, compliance: 3.4, recovery: 4.4 },
    stressFactorBase: 1.08,
  },
};

export const privilegedAccessMisuseDefinition: OperationalScenarioDefinition = {
  schemaVersion: "1",
  id: "privileged-access-misuse",
  title: "Privileged access misuse",
  category: "security",
  description:
    "Traces how weak privileged governance expands the damage from a single trusted account.",
  applicability: {
    mode: "all",
    rules: [
      {
        kind: "privileged_risk_or_weakness",
        weaknessKeys: ["privileged_access_hygiene"],
        passNarrative:
          "Shared or opaque admin models let one mistake become many downstream changes.",
        failNarrative: "Privileged access appears controlled enough that this scenario is lower priority.",
      },
    ],
  },
  originPoints: [{ kind: "privileged_identity_org_fallback_users" }],
  propagation: propagationStandard,
  escalationStages: [
    {
      order: 1,
      title: "Legitimate admin session behaves maliciously",
      mechanism: "privilege_abuse",
      narrative: [
        {
          type: "text",
          value:
            "A trusted account changes rules, exports data, or disables safeguards — detection is delayed because the actor looks authorized.",
        },
      ],
      affected: { type: "privileged_or_seeds" },
    },
    {
      order: 2,
      title: "Identity and application policies drift",
      mechanism: "lateral_movement",
      narrative: [
        {
          type: "if_role_present",
          role: { role: "identity_system" },
          whenPresent: [
            { type: "label_list", roles: [{ role: "identity_system" }], suffix: " becomes the choke point for containment." },
          ],
          whenAbsent: [
            {
              type: "text",
              value: "Identity sprawl slows containment because policy truth is unclear.",
            },
          ],
        },
      ],
      affected: { type: "roles", roles: [{ role: "identity_system" }] },
    },
    {
      order: 3,
      title: "Customer and financial controls inherit doubt",
      mechanism: "service_degradation",
      narrative: [
        {
          type: "text",
          value:
            "Teams freeze changes while they re-baseline permissions — delivery slows broadly.",
        },
      ],
      affected: {
        type: "roles",
        roles: [{ role: "finance_system" }, { role: "customer_facing_system" }],
      },
    },
  ],
  operationalStrainCategories: ["governance_friction", "assurance_load", "delivery_drag"],
  resilienceModifiers: [{ id: "privileged_high", when: "privileged_access_high", stressFactor: 1.2 }],
  blastWeighting: blastDefault,
  recoveryPathways: [
    {
      id: "jit_admin",
      title: "Just-in-time admin for backbone systems",
      description: "Reduces standing privilege without blocking urgent work.",
      relatedRoles: [{ role: "identity_system" }],
    },
  ],
  mitigationOpportunities: [
    {
      title: "Implement just-in-time admin for backbone systems",
      rationale: "Reduces standing privilege without blocking urgent work.",
      category: "access",
      targetRoles: [{ role: "identity_system" }],
      priorityScore: 89,
    },
    {
      title: "Pair technical changes with named approvers from operations and finance",
      rationale: "Creates non-repudiation for sensitive changes.",
      category: "governance",
      targetRoles: [{ role: "organization" }],
      priorityScore: 76,
    },
  ],
  leadership: {
    headline:
      "Privileged misuse is an operations problem because containment requires freezing change — and change is how work happens.",
    closing: "Clarity on who can do what — and for how long — is the believable control story.",
  },
  impact: {
    base: { operations: 3.5, revenue: 2.7, compliance: 3.6, recovery: 3.0 },
    stressFactorBase: 1.05,
  },
};

export const SCENARIO_DEFINITIONS: readonly OperationalScenarioDefinition[] = [
  phishingCompromiseDefinition,
  ransomwareEscalationDefinition,
  weakMfaExposureDefinition,
  vendorOutageDefinition,
  backupFailureDefinition,
  privilegedAccessMisuseDefinition,
].sort((a, b) => a.id.localeCompare(b.id));

export const SCENARIO_DEFINITION_MAP: Readonly<
  Record<OperationalScenarioDefinition["id"], OperationalScenarioDefinition>
> = SCENARIO_DEFINITIONS.reduce(
  (acc, def) => {
    acc[def.id] = def;
    return acc;
  },
  {} as Record<OperationalScenarioDefinition["id"], OperationalScenarioDefinition>,
);
