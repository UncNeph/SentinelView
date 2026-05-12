import { z } from "zod";

import type { Json } from "@/types/database";
import {
  assetCategorizationSchema,
  companyContextSchema,
  complianceTargetsSchema,
  operationalDependenciesSchema,
  securityMaturitySchema,
  type AssetCategorization,
  type CompanyContext,
  type ComplianceTargets,
  type OperationalDependencies,
  type SecurityMaturity,
} from "@/types/operational-profile";

export type ParsedOperationalProfile = {
  company: CompanyContext | null;
  security: SecurityMaturity | null;
  dependencies: OperationalDependencies | null;
  compliance: ComplianceTargets | null;
  assets: AssetCategorization | null;
};

function parseJson<T>(value: Json | undefined, schema: z.ZodType<T>): T | null {
  if (value === null || value === undefined) return null;
  const parsed = schema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

export function parseOperationalProfileJson(profile: {
  company_context: Json;
  security_maturity: Json;
  operational_dependencies: Json;
  compliance_selection: Json;
  asset_categorization: Json;
} | null): ParsedOperationalProfile {
  if (!profile) {
    return {
      company: null,
      security: null,
      dependencies: null,
      compliance: null,
      assets: null,
    };
  }

  return {
    company: parseJson<CompanyContext>(profile.company_context, companyContextSchema),
    security: parseJson<SecurityMaturity>(
      profile.security_maturity,
      securityMaturitySchema,
    ),
    dependencies: parseJson<OperationalDependencies>(
      profile.operational_dependencies,
      operationalDependenciesSchema,
    ),
    compliance: parseJson<ComplianceTargets>(
      profile.compliance_selection,
      complianceTargetsSchema,
    ),
    assets: parseJson<AssetCategorization>(
      profile.asset_categorization,
      assetCategorizationSchema,
    ),
  };
}

/** Deterministic vendor tokenization — no NLP, split on common delimiters. */
export function tokenizeVendorList(text: string): string[] {
  return text
    .split(/[\n,;|]+/g)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}
