import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { PageIntro } from "@/components/layout/page-intro";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getSessionContext } from "@/lib/auth/session-context";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Organization",
};

export default async function OrganizationSettingsPage() {
  const ctx = await getSessionContext();

  if (!ctx.organization) {
    redirect("/onboarding");
  }

  const { organization, profile } = ctx;

  const supabase = await createServerSupabaseClient();
  const { data: operationalProfile } = await supabase
    .from("organization_operational_profiles")
    .select("completed_at")
    .eq("organization_id", organization.id)
    .maybeSingle();

  return (
    <div className="sv-page-stack">
      <PageIntro eyebrow="Tenant" title="Organization profile">
        <p>
          Tenant-scoped record used for simulations and reporting. Additional edit
          controls can be layered in as the product matures.
        </p>
      </PageIntro>
      <Card>
        <CardHeader>
          <CardTitle>{organization.name}</CardTitle>
          <CardDescription>
            Your role: <span className="capitalize">{profile?.role}</span>
          </CardDescription>
        </CardHeader>
        {operationalProfile?.completed_at ? (
          <CardContent className="border-b border-[var(--border)] pt-0 text-xs text-[var(--foreground-muted)]">
            Operational profiling completed{" "}
            {new Date(operationalProfile.completed_at).toLocaleDateString(
              undefined,
              { dateStyle: "medium" },
            )}
            . Responses inform future simulations and reports.
          </CardContent>
        ) : null}
        <CardContent className="grid gap-4 text-sm text-[var(--foreground-muted)] sm:grid-cols-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
              Industry
            </p>
            <p className="mt-1 text-[var(--foreground)]">
              {organization.industry ?? "Not provided yet"}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
              Employees
            </p>
            <p className="mt-1 text-[var(--foreground)]">
              {organization.employee_count != null
                ? organization.employee_count.toLocaleString()
                : "Not provided yet"}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
