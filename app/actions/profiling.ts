"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  getNextProfilingStepId,
  getProfilingStepPath,
  isProfilingStepId,
} from "@/lib/profiling/steps";
import { createServerSupabaseClient } from "@/lib/supabase/server";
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
  type ProfilingStepId,
  type SecurityMaturity,
} from "@/types/operational-profile";

export type ProfilingFormState =
  | { ok: true }
  | { ok: false; message: string };

type OperationalRow = {
  organization_id: string;
  company_context: Json;
  security_maturity: Json;
  operational_dependencies: Json;
  compliance_selection: Json;
  asset_categorization: Json;
};

type OperationalProfilePatch =
  | { company_context: CompanyContext }
  | { security_maturity: SecurityMaturity }
  | { operational_dependencies: OperationalDependencies }
  | { compliance_selection: ComplianceTargets }
  | { asset_categorization: AssetCategorization };

async function requireOrganizationId(): Promise<
  { organizationId: string } | { error: string }
> {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "You need to sign in to continue." };
  }
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("organization_id")
    .eq("id", user.id)
    .maybeSingle();
  if (error || !profile?.organization_id) {
    return { error: "Create your organization before completing profiling." };
  }
  return { organizationId: profile.organization_id };
}

async function loadOrCreateProfileRow(
  organizationId: string,
): Promise<OperationalRow | null> {
  const supabase = await createServerSupabaseClient();
  const { data: existing, error: readError } = await supabase
    .from("organization_operational_profiles")
    .select("*")
    .eq("organization_id", organizationId)
    .maybeSingle();

  if (readError) {
    console.error(readError.message);
    return null;
  }

  if (existing) {
    return existing as OperationalRow;
  }

  const { data: inserted, error: insertError } = await supabase
    .from("organization_operational_profiles")
    .insert({ organization_id: organizationId })
    .select("*")
    .single();

  if (insertError || !inserted) {
    console.error(insertError?.message);
    return null;
  }

  return inserted as OperationalRow;
}

function parseCompanyContext(fd: FormData) {
  const revenue = String(fd.get("revenue_reliance_note") ?? "").trim();
  return companyContextSchema.safeParse({
    primary_operations: String(fd.get("primary_operations") ?? ""),
    revenue_reliance_note: revenue === "" ? undefined : revenue,
    geographic_spread: String(fd.get("geographic_spread") ?? ""),
  });
}

function parseSecurityMaturity(fd: FormData) {
  return securityMaturitySchema.safeParse({
    mfa_coverage: String(fd.get("mfa_coverage") ?? ""),
    backup_posture: String(fd.get("backup_posture") ?? ""),
    privileged_access_model: String(
      fd.get("privileged_access_model") ?? "",
    ),
  });
}

function parseOperationalDependencies(fd: FormData) {
  return operationalDependenciesSchema.safeParse({
    critical_vendors: String(fd.get("critical_vendors") ?? ""),
    vendor_concentration_risk: String(
      fd.get("vendor_concentration_risk") ?? "",
    ),
    operational_bottlenecks: String(fd.get("operational_bottlenecks") ?? ""),
  });
}

function parseComplianceTargets(fd: FormData) {
  const raw = fd.getAll("frameworks").map((v) => String(v));
  return complianceTargetsSchema.safeParse({
    frameworks: raw,
    compliance_pressure: String(fd.get("compliance_pressure") ?? ""),
  });
}

function parseAssetCategorization(fd: FormData) {
  const notes = String(fd.get("notes") ?? "").trim();
  return assetCategorizationSchema.safeParse({
    erp: String(fd.get("erp") ?? ""),
    identity_email: String(fd.get("identity_email") ?? ""),
    customer_facing_apps: String(fd.get("customer_facing_apps") ?? ""),
    data_platform: String(fd.get("data_platform") ?? ""),
    finance_systems: String(fd.get("finance_systems") ?? ""),
    notes: notes === "" ? undefined : notes,
  });
}

function firstIssueMessage(error: { issues: { message: string }[] }) {
  return error.issues[0]?.message ?? "Invalid input.";
}

async function finalizeProfiling(organizationId: string, row: OperationalRow) {
  const supabase = await createServerSupabaseClient();
  const compliance = row.compliance_selection as ComplianceTargets;
  const targets =
    compliance &&
    typeof compliance === "object" &&
    "frameworks" in compliance &&
    Array.isArray(compliance.frameworks)
      ? compliance.frameworks
      : [];

  const { error: orgError } = await supabase
    .from("organizations")
    .update({ compliance_targets: targets })
    .eq("id", organizationId);

  if (orgError) {
    console.error(orgError.message);
    return {
      ok: false as const,
      message: "Could not sync compliance targets to your organization profile.",
    };
  }

  const { error: doneError } = await supabase
    .from("organization_operational_profiles")
    .update({ completed_at: new Date().toISOString() })
    .eq("organization_id", organizationId);

  if (doneError) {
    console.error(doneError.message);
    return {
      ok: false as const,
      message: "Could not mark profiling complete. Try again.",
    };
  }

  return { ok: true as const };
}

export async function submitOperationalProfilingStep(
  _prev: ProfilingFormState | undefined,
  formData: FormData,
): Promise<ProfilingFormState> {
  const stepRaw = String(formData.get("stepId") ?? "");
  if (!isProfilingStepId(stepRaw)) {
    return { ok: false, message: "Unknown step." };
  }
  const stepId: ProfilingStepId = stepRaw;

  const org = await requireOrganizationId();
  if ("error" in org) {
    return { ok: false, message: org.error };
  }

  const existingRow = await loadOrCreateProfileRow(org.organizationId);
  if (!existingRow) {
    return {
      ok: false,
      message:
        "Could not load your operational profile. Apply the latest Supabase migration and try again.",
    };
  }

  const supabase = await createServerSupabaseClient();

  let patch: OperationalProfilePatch | null = null;

  switch (stepId) {
    case "company-context": {
      const r = parseCompanyContext(formData);
      if (!r.success) {
        return { ok: false, message: firstIssueMessage(r.error) };
      }
      patch = { company_context: r.data };
      break;
    }
    case "security-maturity": {
      const r = parseSecurityMaturity(formData);
      if (!r.success) {
        return { ok: false, message: firstIssueMessage(r.error) };
      }
      patch = { security_maturity: r.data };
      break;
    }
    case "operational-dependencies": {
      const r = parseOperationalDependencies(formData);
      if (!r.success) {
        return { ok: false, message: firstIssueMessage(r.error) };
      }
      patch = { operational_dependencies: r.data };
      break;
    }
    case "compliance-targets": {
      const r = parseComplianceTargets(formData);
      if (!r.success) {
        return { ok: false, message: firstIssueMessage(r.error) };
      }
      patch = { compliance_selection: r.data };
      break;
    }
    case "key-systems": {
      const r = parseAssetCategorization(formData);
      if (!r.success) {
        return { ok: false, message: firstIssueMessage(r.error) };
      }
      patch = { asset_categorization: r.data };
      break;
    }
    default:
      return { ok: false, message: "Unsupported step." };
  }

  if (!patch) {
    return { ok: false, message: "Nothing to save." };
  }

  const { error: updateError } = await supabase
    .from("organization_operational_profiles")
    .update(patch)
    .eq("organization_id", org.organizationId);

  if (updateError) {
    console.error(updateError.message);
    return {
      ok: false,
      message:
        "Could not save this step. Confirm RLS policies and the operational profile table exist.",
    };
  }

  revalidatePath("/profiling", "layout");
  revalidatePath("/dashboard", "layout");

  if (stepId === "key-systems") {
    const refreshed = await loadOrCreateProfileRow(org.organizationId);
    if (!refreshed) {
      return { ok: false, message: "Could not verify your profile after save." };
    }
    const fin = await finalizeProfiling(org.organizationId, refreshed);
    if (!fin.ok) {
      return fin;
    }
    redirect("/dashboard");
  }

  const nextId = getNextProfilingStepId(stepId);
  if (nextId) {
    redirect(getProfilingStepPath(nextId));
  }

  redirect("/dashboard");
}
