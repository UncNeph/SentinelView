import { redirect } from "next/navigation";

import { OnboardingShell } from "@/components/layout/onboarding-shell";
import { getSessionContext } from "@/lib/auth/session-context";
import { resolveWorkspacePath } from "@/lib/profiling/status";

export default async function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await getSessionContext();

  if (!ctx.user) {
    redirect("/login");
  }

  if (ctx.organization) {
    redirect(await resolveWorkspacePath(ctx.organization.id));
  }

  return <OnboardingShell>{children}</OnboardingShell>;
}
