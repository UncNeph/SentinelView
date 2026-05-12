import type { Metadata } from "next";

import { LoginForm } from "@/components/forms/auth/login-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SupabaseSetupCallout } from "@/components/system/supabase-setup-callout";
import { getSessionContext } from "@/lib/auth/session-context";

export const metadata: Metadata = {
  title: "Sign in",
};

type LoginPageProps = {
  searchParams: Promise<{ error?: string | string[] }>;
};

function loginErrorFromQueryParam(
  raw: string | string[] | undefined,
): string | null {
  const q = Array.isArray(raw) ? raw[0] : raw;
  if (q === "auth") return "We could not complete sign-in. Try again.";
  if (q === "config") return "Supabase is not configured on this environment.";
  if (q === "missing") return "Enter your email and password.";
  return null;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const ctx = await getSessionContext();
  const sp = await searchParams;
  const initialError = loginErrorFromQueryParam(sp.error);

  return (
    <Card className="shadow-[var(--shadow-md)]">
      <CardHeader>
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
          Access
        </p>
        <CardTitle className="mt-2">Sign in</CardTitle>
        <CardDescription>
          Access your SentinelView workspace with your work email.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {!ctx.configured ? <SupabaseSetupCallout /> : null}
        <LoginForm initialError={initialError} />
      </CardContent>
    </Card>
  );
}
