import type { ReactNode } from "react";

import { OperationalContextStrip } from "@/components/operational-model/operational-context-strip";
import { PresentationAwareMain } from "@/components/presentation/presentation-aware-main";
import { AppHeader } from "@/components/navigation/app-header";
import { AppSidebar } from "@/components/navigation/app-sidebar";

import type { NavItem } from "@/components/navigation/nav-config";

type AppShellProps = {
  children: ReactNode;
  navItems: NavItem[];
  header: {
    title: string;
    subtitle?: string;
    subtitleSlot?: ReactNode;
    headerActions?: ReactNode;
  };
  userEmail?: string | null;
  productName?: string;
};

export function AppShell({
  children,
  navItems,
  header,
  userEmail,
  productName,
}: AppShellProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col md:flex-row">
      <AppSidebar items={navItems} productName={productName} />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-[var(--surface-muted)]/80 md:bg-transparent">
        <AppHeader
          title={header.title}
          subtitle={header.subtitle}
          subtitleSlot={header.subtitleSlot}
          headerActions={header.headerActions}
          userEmail={userEmail}
        />
        <OperationalContextStrip />
        <PresentationAwareMain>{children}</PresentationAwareMain>
      </div>
    </div>
  );
}
