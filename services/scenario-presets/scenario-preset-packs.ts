import type { ScenarioPresetPack } from "@/types/scenario-preset-pack";

/**
 * Deterministic preset library — credible operational resilience demos only.
 * Templates reference the existing simulation engine (`OperationalScenarioDefinition` ids).
 */
export const SCENARIO_PRESET_PACKS: readonly ScenarioPresetPack[] = [
  {
    schemaVersion: "1",
    id: "identity-disruption",
    title: "Identity disruption",
    intentLine:
      "Shows how workforce and admin identity friction slows revenue and fulfillment work without invoking exotic threats.",
    onboardingSummary:
      "Use when your org has modeled users and an identity backbone; pairs with MFA and session hygiene storylines.",
    organizationProfileAssumptions: [
      "Mid-sized distributed workforce with SaaS-heavy access patterns.",
      "Identity provider is the authoritative gate for finance and customer-facing applications.",
      "Change windows are limited; incident response competes with month-end and delivery commitments.",
    ],
    dependencyStructures: [
      {
        id: "idp-to-apps",
        label: "Identity provider to applications",
        description:
          "Users authenticate through a central IdP; downstream apps inherit trust from that channel.",
        graphModelingHints: [
          "Include identity_email or equivalent identity archetype.",
          "depends_on or access edges from workforce users toward identity and critical apps.",
        ],
      },
      {
        id: "admin-consoles",
        label: "Administrative consoles",
        description:
          "Break-glass and admin roles exist for configuration changes; fewer people, higher blast per account.",
        graphModelingHints: [
          "Mark privileged paths where admin surfaces sit behind the same identity stack.",
        ],
      },
    ],
    operationalContext:
      "During the disruption window, help-desk queues lengthen, session resets cascade, and leaders approve exceptions manually because automated trust signals are degraded.",
    resiliencePostureAssumptions: [
      "MFA coverage is uneven across SaaS tenants or optional for some admin tiers.",
      "Session lifetime and device posture policies are not uniformly enforced.",
      "Runbooks assume identity recovery completes within a multi-day window, not hours.",
    ],
    propagationExpectations: [
      "Seeds anchor on modeled user entry points; strain rises fastest on identity-adjacent paths.",
      "Finance and customer-facing archetypes inherit delay when credentials cannot be trusted.",
      "Blast radius grows with workflow breadth behind the same identity channel — not with hop count alone.",
    ],
    operationalObservations: [
      {
        id: "preset-identity-1",
        category: "strain",
        statement:
          "Identity-adjacent workflows carry disproportionate operational strain when verification work concentrates on a single channel.",
        sources: ["preset:identity-disruption", "template:weak-mfa-exposure"],
        priority: 72,
      },
      {
        id: "preset-identity-2",
        category: "propagation",
        statement:
          "Propagation remains structural: dependency and access edges determine where delay accumulates, not lateral 'attack paths'.",
        sources: ["preset:identity-disruption", "engine:graph_dependency_propagation"],
        priority: 68,
      },
      {
        id: "preset-identity-3",
        category: "resilience",
        statement:
          "Phishing-resistant MFA and shorter admin sessions are the credible dampeners because they reduce durable misuse time.",
        sources: ["preset:identity-disruption", "template:mitigation_mfa"],
        priority: 64,
      },
    ],
    primaryScenarioTemplateId: "weak-mfa-exposure",
    companionScenarioTemplateIds: ["phishing-compromise"],
    graphReadinessChecklist: [
      "At least one workforce or user seed node.",
      "Model identity system when possible so applicability gates pass consistently.",
      "Link finance or customer-facing systems when you want revenue-timing strain visible.",
    ],
  },
  {
    schemaVersion: "1",
    id: "vendor-concentration",
    title: "Vendor concentration",
    intentLine:
      "Demonstrates how a small set of external providers concentrates delivery risk when SLAs slip.",
    onboardingSummary:
      "Best when vendors are attached to assets; the engine seeds from high blast-radius vendor nodes.",
    organizationProfileAssumptions: [
      "Two to four vendors carry a large share of operational load (collaboration, payments, or industry SaaS).",
      "Workarounds exist on paper but are not rehearsed at scale.",
      "Customer commitments assume vendor uptime within published SLAs.",
    ],
    dependencyStructures: [
      {
        id: "vendor-asset-managed",
        label: "Vendor-managed critical assets",
        description:
          "Critical assets declare vendor relationships; outage stress follows managed_by edges.",
        graphModelingHints: [
          "Populate vendor field on critical/high assets to create vendor nodes.",
          "managed_by edges from assets to vendors (built from profiling).",
        ],
      },
      {
        id: "workflow-to-vendor",
        label: "Workflow dependency",
        description:
          "Revenue and operations workflows assume API availability from the same vendor footprint.",
        graphModelingHints: [
          "Connect workflow slices or ERP/customer systems to vendor concentration where realistic.",
        ],
      },
    ],
    operationalContext:
      "Teams shift to manual processes; error rates and overtime increase while leadership negotiates priority with the provider.",
    resiliencePostureAssumptions: [
      "Failover paths are documented but not exercised on a predictable cadence.",
      "Vendor concentration modifiers apply when blast-weighting detects tight coupling.",
    ],
    propagationExpectations: [
      "Origin resolves to top blast-radius vendors when modeled.",
      "Downstream starvation appears on workflow-linked nodes before abstract 'blast' scores peak.",
      "Coordination load rises as manual workaround demand spreads across the org node.",
    ],
    operationalObservations: [
      {
        id: "preset-vendor-1",
        category: "concentration",
        statement:
          "Operational blast concentrates when a small vendor set supports multiple critical workflows.",
        sources: ["preset:vendor-concentration", "template:vendor-outage"],
        priority: 78,
      },
      {
        id: "preset-vendor-2",
        category: "vendor_recovery",
        statement:
          "Recovery timelines are credibility-limited: informal runbooks extend calendar time even when technical restore is possible.",
        sources: ["preset:vendor-concentration", "strain:coordination_load"],
        priority: 70,
      },
      {
        id: "preset-vendor-3",
        category: "dependency",
        statement:
          "Dependency edges from workflows to vendors explain delay propagation without security-event theatrics.",
        sources: ["preset:vendor-concentration", "engine:depends_on"],
        priority: 66,
      },
    ],
    primaryScenarioTemplateId: "vendor-outage",
    companionScenarioTemplateIds: ["ransomware-escalation"],
    graphReadinessChecklist: [
      "Ensure at least one modeled vendor (typically via asset vendor metadata).",
      "Attach revenue- or customer-critical assets to those vendors for clearer narrative.",
    ],
  },
  {
    schemaVersion: "1",
    id: "ransomware-recovery-strain",
    title: "Ransomware-style recovery strain",
    intentLine:
      "Frames encryption-style disruption as recovery, cash-timing, and vendor coordination stress — not technical novelty.",
    onboardingSummary:
      "Use when identity, ERP, or backup stress is modeled; emphasizes leadership and restore proof.",
    organizationProfileAssumptions: [
      "Backbone systems (identity, ERP, file platforms) share recovery dependencies.",
      "Finance needs defensible positions on revenue recognition and obligations during extended downtime.",
      "External counsel or insurers may be in scope but are not modeled as attack simulation.",
    ],
    dependencyStructures: [
      {
        id: "shared-infrastructure",
        label: "Shared infrastructure footprint",
        description:
          "Users, identity, and ERP participate in the same recovery wave because restores are ordered and gated.",
        graphModelingHints: [
          "Model identity_system and erp_system nodes where applicable.",
          "Union-style connectivity from users toward backbone systems.",
        ],
      },
      {
        id: "vendor-on-critical-path",
        label: "Vendors on the restore path",
        description:
          "Critical vendors participate in validation and data handoff during restore sequencing.",
        graphModelingHints: [
          "Include vendor_top_blast roles by modeling high-blast vendors tied to recovery.",
        ],
      },
    ],
    operationalContext:
      "Calendar time extends because parallel workstreams (security validation, restore proof, customer comms) contend for the same leadership bandwidth and system windows.",
    resiliencePostureAssumptions: [
      "End-to-end restores are not consistently proven at production fidelity.",
      "Segmentation between everyday access and admin paths is incomplete but plausible.",
    ],
    propagationExpectations: [
      "Escalation moves from user seeds toward identity and ERP unions when those archetypes exist.",
      "Vendor coordination stage stresses top blast vendors when present.",
      "Recovery stress concentrates on organization-level decision load and backup uncertainty signals.",
    ],
    operationalObservations: [
      {
        id: "preset-rw-1",
        category: "strain",
        statement:
          "Recovery uncertainty dominates strain when backup proof is thin — the scenario is anchored on operational ambiguity.",
        sources: ["preset:ransomware-recovery-strain", "template:ransomware-escalation"],
        priority: 80,
      },
      {
        id: "preset-rw-2",
        category: "coordination",
        statement:
          "Vendor coordination adds calendar time independent of encryption mechanics — a credible operations bottleneck.",
        sources: ["preset:ransomware-recovery-strain", "mechanism:vendor_dependency"],
        priority: 74,
      },
      {
        id: "preset-rw-3",
        category: "resilience",
        statement:
          "Prove restores for backbone systems: the mitigation narrative is decision-cycle compression, not 'threat hunting'.",
        sources: ["preset:ransomware-recovery-strain", "pathway:restore_proof"],
        priority: 69,
      },
    ],
    primaryScenarioTemplateId: "ransomware-escalation",
    companionScenarioTemplateIds: ["backup-failure", "vendor-outage"],
    graphReadinessChecklist: [
      "Model identity, ERP, or clarify backup posture so applicability passes.",
      "Optionally attach vendors that sit on the restore critical path.",
    ],
  },
  {
    schemaVersion: "1",
    id: "privileged-access-concentration",
    title: "Privileged access concentration",
    intentLine:
      "Shows how standing admin rights expand the cost of a single trusted-account mistake across finance and customer channels.",
    onboardingSummary:
      "Runs when privileged risk or hygiene weakness is present; containment implies freezing change.",
    organizationProfileAssumptions: [
      "Small set of shared or emergency admin accounts still exists for legacy systems.",
      "JIT or PAM coverage is partial; many changes occur under long-lived sessions.",
      "Auditors ask for named approvers for sensitive configuration drift.",
    ],
    dependencyStructures: [
      {
        id: "privileged-to-identity",
        label: "Privileged control of identity policy",
        description:
          "Privileged nodes can alter the same gates others rely on for session truth.",
        graphModelingHints: [
          "Include privileged_access archetype where profiling allows.",
          "Link privileged nodes toward identity_system for choke-point narratives.",
        ],
      },
      {
        id: "downstream-freeze",
        label: "Downstream freeze on finance and customer systems",
        description:
          "While permissions are re-baselined, delivery and cash processes slow.",
        graphModelingHints: [
          "finance_system and customer_facing_system nodes increase realism of stage three.",
        ],
      },
    ],
    operationalContext:
      "Operations experience a broad slowdown because containment requires pausing configuration changes while investigators re-establish policy truth.",
    resiliencePostureAssumptions: [
      "privileged_access_hygiene weakness or high privileged risk triggers template applicability.",
      "Emergency access remains socially acceptable despite audit friction.",
    ],
    propagationExpectations: [
      "Origin resolves to privileged or identity-fallback user seeds deterministically.",
      "Identity policy drift stage stresses identity_system when modeled.",
      "Blast accumulates on governance and assurance dimensions more than raw node count.",
    ],
    operationalObservations: [
      {
        id: "preset-priv-1",
        category: "privilege",
        statement:
          "Standing privilege converts a local mistake into organization-wide change freezes — an operational resilience outcome.",
        sources: ["preset:privileged-access-concentration", "template:privileged-access-misuse"],
        priority: 77,
      },
      {
        id: "preset-priv-2",
        category: "coordination",
        statement:
          "Named approvers and JIT admin reduce non-repudiation gaps that otherwise extend incidents.",
        sources: ["preset:privileged-access-concentration", "mitigation:jit_admin"],
        priority: 71,
      },
      {
        id: "preset-priv-3",
        category: "amplification",
        statement:
          "Assurance load rises when customer and financial controls inherit doubt from unclear permission state.",
        sources: ["preset:privileged-access-concentration", "strain:assurance_load"],
        priority: 67,
      },
    ],
    primaryScenarioTemplateId: "privileged-access-misuse",
    companionScenarioTemplateIds: ["weak-mfa-exposure", "phishing-compromise"],
    graphReadinessChecklist: [
      "Surface privileged_access_hygiene weakness or ensure privileged risk is modeled as high.",
      "Connect identity and finance/customer archetypes for fuller escalation text.",
    ],
  },
  {
    schemaVersion: "1",
    id: "cloud-dependency-disruption",
    title: "Cloud dependency disruption",
    intentLine:
      "Treats hyperscaler and multi-tenant SaaS concentration as operational vendor risk — API and control-plane pauses, not geopolitical scenarios.",
    onboardingSummary:
      "Maps to the vendor outage template with cloud-native framing; requires modeled vendors on critical assets.",
    organizationProfileAssumptions: [
      "Core collaboration, identity, or data services run on a small number of cloud providers.",
      "API rate limits and regional incidents are part of normal operating reality.",
      "Exit planning is immature relative to actual coupling.",
    ],
    dependencyStructures: [
      {
        id: "saas-api-coupling",
        label: "SaaS API coupling",
        description:
          "Internal workflows call vendor APIs synchronously; degradation becomes user-visible latency and failure.",
        graphModelingHints: [
          "Label vendors that represent hyperscaler or major SaaS suites on critical assets.",
        ],
      },
      {
        id: "shared-control-plane",
        label: "Shared control plane",
        description:
          "Administrative changes and support tickets route through the same provider portals as runtime workloads.",
        graphModelingHints: [
          "Optional: correlate vendor nodes with multiple asset types to show concentration.",
        ],
      },
    ],
    operationalContext:
      "Incident bridges focus on dependency mapping and honest RTO conversations with finance and customer teams while provider status pages lag internal telemetry.",
    resiliencePostureAssumptions: [
      "Failover is often 'architecturally possible' but not funded as running capacity.",
      "Vendor concentration modifier may apply when blast signals show tight coupling.",
    ],
    propagationExpectations: [
      "Same propagation profile as vendor outage: provider degradation seeds from vendor_top_blast.",
      "Workflow starvation follows modeled workflow slices and dependent systems.",
    ],
    operationalObservations: [
      {
        id: "preset-cloud-1",
        category: "vendor_recovery",
        statement:
          "Cloud dependency disruption presents as vendor SLA and workaround load — credible without escalating to strategic conflict narratives.",
        sources: ["preset:cloud-dependency-disruption", "template:vendor-outage"],
        priority: 75,
      },
      {
        id: "preset-cloud-2",
        category: "dependency",
        statement:
          "Structural dependency edges carry delay; the demo stays grounded in modeled managed_by and workflow coupling.",
        sources: ["preset:cloud-dependency-disruption", "graph:managed_by"],
        priority: 70,
      },
      {
        id: "preset-cloud-3",
        category: "strain",
        statement:
          "Delivery drag rises when manual workarounds replace API-backed steps at scale.",
        sources: ["preset:cloud-dependency-disruption", "strain:delivery_drag"],
        priority: 65,
      },
    ],
    primaryScenarioTemplateId: "vendor-outage",
    companionScenarioTemplateIds: ["ransomware-escalation", "weak-mfa-exposure"],
    graphReadinessChecklist: [
      "Model vendors that represent cloud/SaaS dependencies on critical paths.",
      "Keep the narrative in operational resilience language — avoid cyberwar framing.",
    ],
  },
  {
    schemaVersion: "1",
    id: "operational-coordination-overload",
    title: "Operational coordination overload",
    intentLine:
      "Highlights verification queues, leadership attention, and cross-team synchronization as the dominant bottleneck after an initial access stressor.",
    onboardingSummary:
      "Pairs with phishing compromise: coordination and identity strain dominate rather than technical depth.",
    organizationProfileAssumptions: [
      "Incident response is part-time for most executives; war rooms compete with customer commitments.",
      "Identity and finance teams are small relative to workforce size.",
      "Comms channels are email- and chat-heavy without a single operational source of truth.",
    ],
    dependencyStructures: [
      {
        id: "verification-bottleneck",
        label: "Verification bottleneck",
        description:
          "Many teams need identity or finance sign-off to resume work; edges converge on few nodes.",
        graphModelingHints: [
          "Converging edges from multiple user seeds toward identity and finance systems.",
        ],
      },
      {
        id: "workflow-parallelism",
        label: "Parallel customer workflows",
        description:
          "Multiple workflow slices depend on the same trusted credentials during reset windows.",
        graphModelingHints: [
          "Model multiple workflow or customer-facing paths for richer cascade text.",
        ],
      },
    ],
    operationalContext:
      "Queues grow while credentials reset; executives spend time on stakeholder comms instead of delivery work — a credible SMB pattern.",
    resiliencePostureAssumptions: [
      "Phishing template applicability: at least one modeled user.",
      "Coordination amplification may apply when identity bridges are busy.",
    ],
    propagationExpectations: [
      "Credential chain catalog emphasizes workforce seeds then identity-or-seeds expansion.",
      "Customer-visible delay stage targets workflow slices when present.",
    ],
    operationalObservations: [
      {
        id: "preset-coord-1",
        category: "coordination",
        statement:
          "Coordination load can exceed technical severity when verification is human-gated and serial.",
        sources: ["preset:operational-coordination-overload", "template:phishing-compromise"],
        priority: 76,
      },
      {
        id: "preset-coord-2",
        category: "strain",
        statement:
          "Strain accumulates on identity_dependency and coordination_load lenses — appropriate for executive pacing.",
        sources: ["preset:operational-coordination-overload", "strain:coordination_load"],
        priority: 72,
      },
      {
        id: "preset-coord-3",
        category: "resilience",
        statement:
          "Executive-backed rehearsal and clear reporting paths reduce thrash without adding dashboard noise.",
        sources: ["preset:operational-coordination-overload", "mitigation:governance_rehearsal"],
        priority: 63,
      },
    ],
    primaryScenarioTemplateId: "phishing-compromise",
    companionScenarioTemplateIds: ["weak-mfa-exposure", "vendor-outage"],
    graphReadinessChecklist: [
      "Model workforce users and identity when possible.",
      "Add finance and customer-facing links to show revenue-timing friction.",
    ],
  },
  {
    schemaVersion: "1",
    id: "backup-recovery-uncertainty",
    title: "Backup recovery uncertainty",
    intentLine:
      "Surfaces how unproven restores extend incidents by turning technical ambiguity into cash, customer, and assurance risk.",
    onboardingSummary:
      "Runs when backup stress signals or backup_and_recovery_fragility weakness is present.",
    organizationProfileAssumptions: [
      "Leadership believes backups exist but evidence of successful full restores is sparse.",
      "Data owners are not always involved in scope decisions for protection policies.",
      "Regulators or key customers may request restore evidence under stress.",
    ],
    dependencyStructures: [
      {
        id: "org-data-platform",
        label: "Organization and data platform coupling",
        description:
          "Restore validation involves org governance nodes and data platform archetypes together.",
        graphModelingHints: [
          "Model data_platform where possible for stage anchoring.",
        ],
      },
      {
        id: "compliance-obligations",
        label: "Compliance evidence chain",
        description:
          "Assurance questions stack when credible restore artifacts are missing.",
        graphModelingHints: [
          "Compliance obligations nodes improve narrative depth when modeled.",
        ],
      },
    ],
    operationalContext:
      "War-room debates oscillate between parallel rebuild and continued restore attempts; legal and finance participation increases calendar time.",
    resiliencePostureAssumptions: [
      "backup_fragility_high modifier may apply when profiling indicates weak restore posture.",
      "Template applicability requires backup stress pathway or the fragility weakness key.",
    ],
    propagationExpectations: [
      "Origin uses org_and_data_platform seeding pattern.",
      "Escalation progresses through governance_gap and compliance-facing stages deterministically.",
    ],
    operationalObservations: [
      {
        id: "preset-bk-1",
        category: "resilience",
        statement:
          "Recovery uncertainty is a first-class strain driver — drills with data owners are the believable countermeasure.",
        sources: ["preset:backup-recovery-uncertainty", "template:backup-failure"],
        priority: 82,
      },
      {
        id: "preset-bk-2",
        category: "compliance_workflow",
        statement:
          "Customer and regulator evidence requests linger when restore proof is weak — compliance_workflow strain rises credibly.",
        sources: ["preset:backup-recovery-uncertainty", "stage:compliance_evidence"],
        priority: 74,
      },
      {
        id: "preset-bk-3",
        category: "propagation",
        statement:
          "Propagation remains bounded by modeled obligations and data platform relationships — no speculative blast expansion.",
        sources: ["preset:backup-recovery-uncertainty", "engine:graph_dependency_propagation"],
        priority: 66,
      },
    ],
    primaryScenarioTemplateId: "backup-failure",
    companionScenarioTemplateIds: ["ransomware-escalation"],
    graphReadinessChecklist: [
      "Ensure backup_and_recovery_fragility weakness exists or backup stress is modeled as high.",
      "Attach data platform and compliance elements when available.",
    ],
  },
  {
    schemaVersion: "1",
    id: "communication-workflow-disruption",
    title: "Communication workflow disruption",
    intentLine:
      "Uses credible inbox-led stress to show how customer-facing and internal comms workflows stall when trust in credentials is temporarily lost.",
    onboardingSummary:
      "Anchored on phishing-led compromise with emphasis on workflow and customer-visible delay.",
    organizationProfileAssumptions: [
      "Sales and support rely on the same messaging stack tied to corporate identity.",
      "Executives are visible targets for targeted messages; reporting paths are informal.",
      "Customer comms during incidents are drafted ad hoc without pre-approved templates.",
    ],
    dependencyStructures: [
      {
        id: "inbox-to-identity",
        label: "Inbox to identity misuse",
        description:
          "Initial vector is user messaging surfaces; misuse moves toward identity-gated apps.",
        graphModelingHints: [
          "User seeds with weak signals or pooled users for origin resolution.",
        ],
      },
      {
        id: "customer-touchpoints",
        label: "Customer touchpoints",
        description:
          "Customer-facing systems and workflow slices inherit delay when staff cannot authenticate confidently.",
        graphModelingHints: [
          "customer_facing_system and workflow_slice connections from identity-dependent paths.",
        ],
      },
    ],
    operationalContext:
      "Staff shift to out-of-band channels; response quality becomes uneven and audit trails fragment while resets proceed.",
    resiliencePostureAssumptions: [
      "MFA and reporting hygiene are improving but not complete — credible partial posture.",
      "Executive time is the scarce resource for customer messaging decisions.",
    ],
    propagationExpectations: [
      "Phishing catalog: seeds first, identity_or_seeds second, finance and customer roles third, workflow slices fourth.",
      "Amplification may emphasize coordination_load on identity bridges.",
    ],
    operationalObservations: [
      {
        id: "preset-comms-1",
        category: "coordination",
        statement:
          "Communication workflow disruption is primarily coordination and customer-patience strain — aligned with executive-friendly playback.",
        sources: ["preset:communication-workflow-disruption", "template:phishing-compromise"],
        priority: 73,
      },
      {
        id: "preset-comms-2",
        category: "dependency",
        statement:
          "Customer-visible delay follows modeled workflow dependencies rather than hypothetical lateral movement maps.",
        sources: ["preset:communication-workflow-disruption", "affected:workflow_slice"],
        priority: 69,
      },
      {
        id: "preset-comms-3",
        category: "resilience",
        statement:
          "Tighten MFA and shorten sessions on high-risk apps — practical dampeners that simulation remediations echo.",
        sources: ["preset:communication-workflow-disruption", "mitigation:session_hygiene"],
        priority: 64,
      },
    ],
    primaryScenarioTemplateId: "phishing-compromise",
    companionScenarioTemplateIds: ["weak-mfa-exposure"],
    graphReadinessChecklist: [
      "Model at least one user workforce node.",
      "Link customer-facing systems for clearer customer-visible delay stage.",
    ],
  },
];
