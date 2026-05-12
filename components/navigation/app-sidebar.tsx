"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { cn } from "@/lib/utils/cn";

import type { NavItem } from "@/components/navigation/nav-config";

type AppSidebarProps = {
  items: NavItem[];
  productName?: string;
};

function isNavItemActive(
  pathname: string,
  itemHref: string,
  siblingHrefs: readonly string[],
): boolean {
  if (pathname === itemHref) return true;
  if (itemHref === "/dashboard") return false;
  const prefix = `${itemHref}/`;
  if (!pathname.startsWith(prefix)) return false;
  const hasMoreSpecificMatch = siblingHrefs.some((h) => {
    if (h.length <= itemHref.length) return false;
    if (!h.startsWith(prefix)) return false;
    return pathname === h || pathname.startsWith(`${h}/`);
  });
  return !hasMoreSpecificMatch;
}

export function AppSidebar({
  items,
  productName = "SentinelView",
}: AppSidebarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const hrefs = items.map((i) => i.href);

  const NavBody = (
    <nav className="flex flex-1 flex-col gap-0.5 p-3 sm:p-3.5" aria-label="Primary">
      <div className="mb-4 border-b border-[var(--border)] px-2 pb-4 sm:mb-5 sm:pb-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
          Navigation
        </p>
        <p className="mt-2 text-base font-semibold tracking-tight text-[var(--foreground)]">
          {productName}
        </p>
      </div>
      {items.map((item) => {
        const active = isNavItemActive(pathname, item.href, hrefs);

        if (item.disabled) {
          return (
            <span
              key={item.href}
              className="cursor-not-allowed rounded-md px-3 py-2 text-sm text-[var(--foreground-subtle)]"
            >
              {item.label}
              <span className="ml-2 text-xs">Soon</span>
            </span>
          );
        }

        return (
          <Link
            key={item.href}
            href={item.href}
            prefetch
            onClick={() => setOpen(false)}
            className={cn(
              "rounded-lg border-l-2 py-2.5 pl-3 pr-3 text-sm font-medium transition-[background-color,color,border-color] duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]",
              active
                ? "border-[var(--accent)] bg-[var(--muted)] text-[var(--foreground)]"
                : "border-transparent text-[var(--foreground-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      <div className="flex items-center gap-3 border-b border-[var(--border)] bg-[var(--surface)] px-4 py-3 md:hidden">
        <button
          type="button"
          className="rounded-md border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-2 text-sm font-medium text-[var(--foreground)] shadow-[var(--shadow-xs)] transition-[background-color,border-color] duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)] hover:bg-[var(--surface-muted)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] active:bg-[var(--muted)]"
          aria-expanded={open}
          aria-controls="mobile-primary-nav"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Close" : "Menu"}
        </button>
        <span className="text-sm font-medium text-[var(--foreground)]">
          {productName}
        </span>
      </div>

      <aside className="hidden w-[15.5rem] shrink-0 border-r border-[var(--border-strong)] bg-[var(--surface)]/98 shadow-[var(--shadow-xs)] md:flex md:flex-col">
        {NavBody}
      </aside>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-primary-nav"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 0.4, 0, 1] }}
            className="border-b border-[var(--border)] bg-[var(--surface)] md:hidden overflow-hidden"
          >
            {NavBody}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
