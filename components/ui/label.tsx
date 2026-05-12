import { type LabelHTMLAttributes } from "react";

import { cn } from "@/lib/utils/cn";

export type LabelProps = LabelHTMLAttributes<HTMLLabelElement>;

export function Label({ className, ...props }: LabelProps) {
  return (
    <label
      className={cn(
        "text-[0.8125rem] font-semibold leading-snug tracking-tight text-[var(--foreground)]",
        className,
      )}
      {...props}
    />
  );
}
