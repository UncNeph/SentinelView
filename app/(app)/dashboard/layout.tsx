import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { AppShell } from "@/components/layout/app-shell";
import { DashboardExperienceSubtitle } from "@/components/presentation/dashboard-experience-subtitle";
import { PresentationAltitudeControl } from "@/components/presentation/presentation-altitude-control";
import { PresentationModeProvider } from "@/components/presentation/presentation-mode-provider";
import { OperationalModelProvider } from "@/components/operational-model/operational-model-context";
import { dashboardNavItems, presentationWalkthroughNavItems } from "@/components/navigation/nav-config";
import { getSessionContext } from "@/lib/auth/session-context";
import { PRESENTATION_MODE_COOKIE } from "@/lib/presentation-mode/constants";
import { resolvePresentationMode } from "@/lib/presentation-mode/resolve-initial-mode";
import { getFirstProfilingStepPath } from "@/lib/profiling/steps";
import { isOperationalProfilingComplete } from "@/lib/profiling/status";

export default async function DashboardLayout({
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

  if (!(await isOperationalProfilingComplete(ctx.organization.id))) {
    redirect(getFirstProfilingStepPath());
  }

  const cookieStore = await cookies();
  const presentationMode = resolvePresentationMode(
    cookieStore.get(PRESENTATION_MODE_COOKIE)?.value,
    ctx.profile?.role,
  );

  const navItems =
    presentationMode === "present" ? presentationWalkthroughNavItems : dashboardNavItems;

  return (
    <OperationalModelProvider>
      <PresentationModeProvider
        initialMode={presentationMode}
        defaultFromRole={ctx.profile?.role ?? null}
      >
        <AppShell
          navItems={navItems}
          header={{
            title: "Operational resilience",
            subtitleSlot: <DashboardExperienceSubtitle />,
            headerActions: <PresentationAltitudeControl />,
          }}
          userEmail={ctx.user.email}
        >
          {children}
        </AppShell>
      </PresentationModeProvider>
    </OperationalModelProvider>
  );
}
