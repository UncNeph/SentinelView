import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProfilingShell } from "@/components/profiling/profiling-shell";
import { ProfilingStepForm } from "@/components/profiling/profiling-step-forms";
import { getSessionContext } from "@/lib/auth/session-context";
import {
  getProfilingStepPath,
  getPreviousProfilingStepId,
  getStepDefinition,
  isProfilingStepId,
} from "@/lib/profiling/steps";
import { createServerSupabaseClient } from "@/lib/supabase/server";

import type { ProfilingStepId } from "@/types/operational-profile";

type PageProps = {
  params: Promise<{ step: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { step } = await params;
  if (!isProfilingStepId(step)) {
    return { title: "Profiling" };
  }
  const def = getStepDefinition(step);
  return { title: def.title };
}

export default async function ProfilingStepPage({ params }: PageProps) {
  const { step } = await params;
  if (!isProfilingStepId(step)) {
    notFound();
  }

  const stepId = step as ProfilingStepId;
  const ctx = await getSessionContext();

  if (!ctx.organization) {
    notFound();
  }

  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("organization_operational_profiles")
    .select("*")
    .eq("organization_id", ctx.organization.id)
    .maybeSingle();

  const prevId = getPreviousProfilingStepId(stepId);
  const backHref = prevId ? getProfilingStepPath(prevId) : null;

  return (
    <ProfilingShell stepId={stepId} backHref={backHref}>
      <ProfilingStepForm
        stepId={stepId}
        defaults={{
          company_context: data?.company_context,
          security_maturity: data?.security_maturity,
          operational_dependencies: data?.operational_dependencies,
          compliance_selection: data?.compliance_selection,
          asset_categorization: data?.asset_categorization,
        }}
      />
    </ProfilingShell>
  );
}
