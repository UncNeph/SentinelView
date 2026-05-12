import type { ProfilingStepId } from "@/types/operational-profile";

/** Short helper labels for structured fields — keeps wording consistent and executive-readable. */
export const geographicSpreadCopy: Record<
  "single" | "regional" | "national" | "global",
  { label: string; hint: string }
> = {
  single: {
    label: "Primarily one site or metro",
    hint: "Most critical work happens in a tight geography.",
  },
  regional: {
    label: "Regional footprint",
    hint: "Multiple sites or states, still bounded regionally.",
  },
  national: {
    label: "National presence",
    hint: "Operations span the country with distributed teams or customers.",
  },
  global: {
    label: "Global footprint",
    hint: "Material dependencies, customers, or staff across countries.",
  },
};

export const mfaCoverageCopy: Record<
  "none" | "partial" | "most" | "full",
  { label: string; hint: string }
> = {
  none: {
    label: "Not in meaningful use",
    hint: "Password-only access is still common for important systems.",
  },
  partial: {
    label: "Partial coverage",
    hint: "MFA exists for some apps or teams, not consistently enforced.",
  },
  most: {
    label: "Broad coverage",
    hint: "Most privileged and business-critical access uses MFA.",
  },
  full: {
    label: "Comprehensive",
    hint: "MFA is the default for workforce and admin access.",
  },
};

export const backupPostureCopy: Record<
  "adhoc" | "documented_untested" | "tested_restores" | "continuous",
  { label: string; hint: string }
> = {
  adhoc: {
    label: "Ad hoc backups",
    hint: "Backups exist informally; recovery expectations are unclear.",
  },
  documented_untested: {
    label: "Documented, rarely tested",
    hint: "Policies exist, but restores are not exercised on a schedule.",
  },
  tested_restores: {
    label: "Tested restores",
    hint: "You periodically prove that recovery works end-to-end.",
  },
  continuous: {
    label: "Mature resilience practice",
    hint: "Backups, monitoring, and recovery drills are part of normal operations.",
  },
};

export const privilegedAccessCopy: Record<
  "shared_admin" | "named_admins" | "pam_or_equivalent" | "unsure",
  { label: string; hint: string }
> = {
  shared_admin: {
    label: "Shared or generic admin accounts",
    hint: "Break-glass or shared credentials still unlock critical systems.",
  },
  named_admins: {
    label: "Named administrators",
    hint: "Individuals are accountable for elevated access.",
  },
  pam_or_equivalent: {
    label: "Privileged access tooling",
    hint: "Vaulting, just-in-time access, or equivalent controls are in place.",
  },
  unsure: {
    label: "Not sure",
    hint: "Leadership lacks a crisp picture — common for growing teams.",
  },
};

export const vendorConcentrationCopy: Record<
  "low" | "moderate" | "high" | "unknown",
  { label: string; hint: string }
> = {
  low: {
    label: "Low concentration",
    hint: "No single vendor is existential for day-to-day operations.",
  },
  moderate: {
    label: "Moderate concentration",
    hint: "A handful of vendors are difficult to replace quickly.",
  },
  high: {
    label: "High concentration",
    hint: "One outage could materially stop revenue or service delivery.",
  },
  unknown: {
    label: "Unknown / not assessed",
    hint: "Dependency risk has not been reviewed recently.",
  },
};

export const compliancePressureCopy: Record<
  "light" | "moderate" | "heavy",
  { label: string; hint: string }
> = {
  light: {
    label: "Light",
    hint: "Informal expectations or narrow contractual mentions.",
  },
  moderate: {
    label: "Moderate",
    hint: "Regular customer or partner assurance questions.",
  },
  heavy: {
    label: "Heavy",
    hint: "Audits, regulators, or insurance drive recurring evidence work.",
  },
};

export const systemCriticalityCopy: Record<
  "none" | "supporting" | "critical",
  { label: string; hint: string }
> = {
  none: {
    label: "Not materially used",
    hint: "The organization does not rely on this archetype today.",
  },
  supporting: {
    label: "Supporting",
    hint: "Important for efficiency, workarounds exist for short outages.",
  },
  critical: {
    label: "Critical",
    hint: "Extended loss directly impacts customers, cash, or compliance.",
  },
};

export const complianceFrameworkLabels: Record<
  | "soc2"
  | "hipaa"
  | "pci_dss"
  | "gdpr"
  | "iso27001"
  | "nist"
  | "cyber_insurance"
  | "contractual"
  | "none",
  string
> = {
  soc2: "SOC 2 / trust reporting",
  hipaa: "HIPAA (or adjacent clinical obligations)",
  pci_dss: "PCI-DSS",
  gdpr: "GDPR / privacy regimes",
  iso27001: "ISO 27001",
  nist: "NIST CSF / 800-series expectations",
  cyber_insurance: "Cyber insurance questionnaires",
  contractual: "Customer or partner contract clauses",
  none: "No formal regime right now",
};

export const profilingStepIntro: Record<ProfilingStepId, string> = {
  "company-context":
    "Plain-language context helps leadership align on what “normal” looks like before we stress-test it.",
  "security-maturity":
    "These answers describe how controls behave in practice — not what policies claim on paper.",
  "operational-dependencies":
    "Dependencies reveal where small failures become big operational pauses.",
  "compliance-targets":
    "We use this to frame consequences in terms your board and customers already understand.",
  "key-systems":
    "You are grouping systems by business role, not building an exhaustive asset inventory.",
};
