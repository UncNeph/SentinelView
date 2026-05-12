import { redirect } from "next/navigation";

import { getSessionContext } from "@/lib/auth/session-context";
import { isOperationalProfilingComplete } from "@/lib/profiling/status";

export const dynamic = "force-dynamic";

export default async function ProfilingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await getSessionContext();

  if (!ctx.user) {
    redirect("/login");
  }

  if (!ctx.organization) {
    redirect("/onboarding");
  }

  if (await isOperationalProfilingComplete(ctx.organization.id)) {
    redirect("/dashboard");
  }

  return <>{children}</>;
}
