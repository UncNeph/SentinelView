"use client";

import type { ReactNode } from "react";

import { cn } from "@/lib/utils/cn";

type PageIntroProps = {
  eyebrow?: string;
  title: string;
  children?: ReactNode;
  className?: string;
};

/**
 * Consistent workspace page header: focal title, optional eyebrow, restrained lead copy.
 */
export function PageIntro({ eyebrow, title, children, className }: PageIntroProps) {
  return (
    <header
      className={cn(
        "border-b border-[var(--border)] pb-8 pt-1 sm:pb-10",
        className,
      )}
    >
      {eyebrow ? (
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
          {eyebrow}
        </p>
      ) : null}
      <h1 className="mt-2.5 text-2xl font-semibold tracking-tight text-[var(--foreground)] md:text-[1.75rem] md:leading-[1.25]">
        {title}
      </h1>
      {children ? (
        <div className="mt-4 max-w-3xl text-[0.9375rem] leading-[1.65] text-[var(--foreground-muted)] md:text-base md:leading-relaxed">
          {children}
        </div>
      ) : null}
    </header>
  );
}
