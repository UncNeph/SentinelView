import { cn } from "@/lib/utils/cn";

import type { HTMLAttributes } from "react";

export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      role="presentation"
      className={cn("sv-skeleton rounded-md bg-[var(--muted)]/85", className)}
      {...props}
    />
  );
}
