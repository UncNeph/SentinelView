import Link from "next/link";
import type { ReactNode } from "react";

export function MarketingShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-full flex-col bg-[var(--background)]">
      <header className="border-b border-[var(--border)] bg-[var(--surface)]/98 shadow-[var(--shadow-xs)] backdrop-blur-[6px] transition-[border-color] duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)]">
        <div className="mx-auto flex max-w-[var(--content-max)] items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link
            href="/"
            className="text-sm font-semibold tracking-tight text-[var(--foreground)] transition-colors duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)] hover:text-[var(--foreground-muted)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
          >
            SentinelView
          </Link>
          <nav className="flex items-center gap-3 sm:gap-4">
            <Link
              href="/login"
              className="text-sm font-medium text-[var(--foreground-muted)] transition-colors duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)] hover:text-[var(--foreground)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="rounded-md bg-[var(--accent)] px-3.5 py-2 text-sm font-medium text-[var(--accent-foreground)] shadow-[var(--shadow-xs)] transition-[background-color,box-shadow] duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)] hover:bg-[var(--accent-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] active:bg-[#172554]"
            >
              Create account
            </Link>
          </nav>
        </div>
      </header>
      <div className="flex flex-1 flex-col">{children}</div>
    </div>
  );
}
