import type { ReactNode } from "react";

import { signOutAction } from "@/app/actions/auth";

import { Button } from "@/components/ui/button";

type AppHeaderProps = {
  title?: string;
  subtitle?: string;
  subtitleSlot?: ReactNode;
  userEmail?: string | null;
  headerActions?: ReactNode;
};

export function AppHeader({
  title = "Workspace",
  subtitle,
  subtitleSlot,
  userEmail,
  headerActions,
}: AppHeaderProps) {
  return (
    <header className="flex flex-col gap-5 border-b border-[var(--border)] bg-[var(--surface)]/92 px-5 py-5 shadow-[var(--shadow-xs)] backdrop-blur-[8px] backdrop-saturate-150 transition-[border-color,background-color] duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)] supports-[backdrop-filter]:bg-[var(--surface)]/88 sm:flex-row sm:items-start sm:justify-between sm:px-8 sm:py-6">
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
          SentinelView
        </p>
        <h1 className="mt-1.5 text-[1.375rem] font-semibold leading-tight tracking-tight text-[var(--foreground)] md:text-2xl">
          {title}
        </h1>
        {subtitleSlot ? (
          subtitleSlot
        ) : subtitle ? (
          <p className="mt-3 max-w-2xl text-[0.9375rem] leading-relaxed text-[var(--foreground-muted)]">
            {subtitle}
          </p>
        ) : null}
      </div>
      <div className="flex shrink-0 flex-col items-start gap-3 border-t border-[var(--border)] pt-4 sm:border-t-0 sm:pt-0 sm:items-end">
        {headerActions}
        {userEmail ? (
          <p className="max-w-[14rem] truncate text-right text-xs text-[var(--foreground-subtle)]">
            {userEmail}
          </p>
        ) : null}
        <form action={signOutAction}>
          <Button type="submit" variant="secondary">
            Sign out
          </Button>
        </form>
      </div>
    </header>
  );
}
