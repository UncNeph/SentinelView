import { z } from "zod";

/** URL segment for each guided step — keep stable for bookmarks and analytics. */
export const PROFILING_STEP_IDS = [
  "company-context",
  "security-maturity",
  "operational-dependencies",
  "compliance-targets",
  "key-systems",
] as const;

export type ProfilingStepId = (typeof PROFILING_STEP_IDS)[number];

export const companyContextSchema = z.object({
  primary_operations: z
    .string()
    .trim()
    .min(1, "Describe how your organization delivers value to customers.")
    .max(2000),
  revenue_reliance_note: z.string().trim().max(1200).optional().or(z.literal("")),
  geographic_spread: z.enum(["single", "regional", "national", "global"]),
});

export type CompanyContext = z.infer<typeof companyContextSchema>;

export const securityMaturitySchema = z.object({
  mfa_coverage: z.enum(["none", "partial", "most", "full"]),
  backup_posture: z.enum([
    "adhoc",
    "documented_untested",
    "tested_restores",
    "continuous",
  ]),
  privileged_access_model: z.enum([
    "shared_admin",
    "named_admins",
    "pam_or_equivalent",
    "unsure",
  ]),
});

export type SecurityMaturity = z.infer<typeof securityMaturitySchema>;

export const operationalDependenciesSchema = z.object({
  critical_vendors: z
    .string()
    .trim()
    .min(1, "List vendors or platforms your operations depend on.")
    .max(2000),
  vendor_concentration_risk: z.enum(["low", "moderate", "high", "unknown"]),
  operational_bottlenecks: z
    .string()
    .trim()
    .min(1, "Describe where work stalls when something breaks.")
    .max(2000),
});

export type OperationalDependencies = z.infer<
  typeof operationalDependenciesSchema
>;

export const COMPLIANCE_FRAMEWORK_SLUGS = [
  "soc2",
  "hipaa",
  "pci_dss",
  "gdpr",
  "iso27001",
  "nist",
  "cyber_insurance",
  "contractual",
  "none",
] as const;

export const complianceFrameworkEnum = z.enum(COMPLIANCE_FRAMEWORK_SLUGS);

export const complianceTargetsSchema = z.object({
  frameworks: z.array(complianceFrameworkEnum).min(1, "Select at least one."),
  compliance_pressure: z.enum(["light", "moderate", "heavy"]),
});

export type ComplianceTargets = z.infer<typeof complianceTargetsSchema>;

const criticality = z.enum(["none", "supporting", "critical"]);

export const assetCategorizationSchema = z.object({
  erp: criticality,
  identity_email: criticality,
  customer_facing_apps: criticality,
  data_platform: criticality,
  finance_systems: criticality,
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
});

export type AssetCategorization = z.infer<typeof assetCategorizationSchema>;

export type OperationalProfileSections = {
  company_context: CompanyContext | Record<string, never>;
  security_maturity: SecurityMaturity | Record<string, never>;
  operational_dependencies: OperationalDependencies | Record<string, never>;
  compliance_selection: ComplianceTargets | Record<string, never>;
  asset_categorization: AssetCategorization | Record<string, never>;
};
