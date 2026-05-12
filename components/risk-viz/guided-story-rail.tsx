"use client";

import { motion } from "framer-motion";

export type StoryStep = {
  id: string;
  label: string;
  hint: string;
};

type GuidedStoryRailProps = {
  steps: readonly StoryStep[];
  activeId: string;
  onSelect: (id: string) => void;
};

export function GuidedStoryRail({ steps, activeId, onSelect }: GuidedStoryRailProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.22, 0.4, 0, 1] }}
      className="sticky top-0 z-10 -mx-1 mb-8 flex flex-wrap gap-2 rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--surface)]/96 px-3 py-3 shadow-[var(--shadow-md)] backdrop-blur-[10px] backdrop-saturate-150"
    >
      {steps.map((step) => {
        const active = step.id === activeId;
        return (
          <button
            key={step.id}
            type="button"
            onClick={() => onSelect(step.id)}
            className={`group flex min-w-[140px] flex-1 flex-col rounded-[var(--radius-card)] border px-3 py-2.5 text-left text-sm transition-[border-color,background-color,box-shadow] duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] ${
              active
                ? "border-[var(--accent)] bg-[var(--muted)] shadow-[var(--shadow-xs)]"
                : "border-transparent bg-[var(--surface-muted)] hover:border-[var(--border)] hover:bg-[var(--surface)]"
            }`}
          >
            <span
              className={`font-semibold ${
                active ? "text-[var(--foreground)]" : "text-[var(--foreground-muted)]"
              }`}
            >
              {step.label}
            </span>
            <span className="mt-0.5 text-xs leading-snug text-[var(--foreground-subtle)]">
              {step.hint}
            </span>
          </button>
        );
      })}
    </motion.div>
  );
}
