import type { Metadata } from "next";

import { RegisterForm } from "@/components/forms/auth/register-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SupabaseSetupCallout } from "@/components/system/supabase-setup-callout";
import { getSessionContext } from "@/lib/auth/session-context";

export const metadata: Metadata = {
  title: "Create account",
};

export default async function RegisterPage() {
  const ctx = await getSessionContext();

  return (
    <Card className="shadow-[var(--shadow-md)]">
      <CardHeader>
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
          Access
        </p>
        <CardTitle className="mt-2">Create your account</CardTitle>
        <CardDescription>
          Next, you will name your organization so SentinelView can scope modeling,
          scoring, and reports to a single tenant workspace.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {!ctx.configured ? <SupabaseSetupCallout /> : null}
        <RegisterForm />
      </CardContent>
    </Card>
  );
}
