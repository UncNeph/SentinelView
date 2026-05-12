import {
  resolveSectionBullets,
  TRUST_TRANSPARENCY_SECTIONS,
} from "@/services/trust-credibility/trust-transparency-content";

import type { TrustGraphScoringFacts } from "@/types/trust-credibility";

type TrustAndCredibilityPanelProps = {
  facts: TrustGraphScoringFacts;
  /** When set, opens one section by default for deep links */
  defaultOpenSectionId?: (typeof TRUST_TRANSPARENCY_SECTIONS)[number]["id"];
};

/**
 * Trust & credibility — bounded transparency for operational intelligence (server-rendered).
 */
export function TrustAndCredibilityPanel({ facts, defaultOpenSectionId }: TrustAndCredibilityPanelProps) {
  return (
    <aside
      className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface-muted)]/35 shadow-[var(--shadow-xs)]"
      aria-labelledby="trust-credibility-heading"
    >
      <div className="border-b border-[var(--border)] bg-[var(--surface)]/80 px-5 py-4 sm:px-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--foreground-subtle)]">
          Trust & transparency
        </p>
        <h2
          id="trust-credibility-heading"
          className="mt-2 text-base font-semibold tracking-tight text-[var(--foreground)]"
        >
          How to read SentinelView outputs
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--foreground-muted)]">
          What is modeled, what is assumed, and where judgment still belongs — without implying
          predictive certainty.
        </p>
      </div>
      <div className="divide-y divide-[var(--border)] px-3 py-2 sm:px-4">
        {TRUST_TRANSPARENCY_SECTIONS.map((section) => {
          const bullets = resolveSectionBullets(section, facts);
          const defaultOpen = defaultOpenSectionId === section.id;
          return (
            <details
              key={section.id}
              className="group rounded-md px-2 py-2 open:bg-[var(--surface)]/70"
              open={defaultOpen}
            >
              <summary className="cursor-pointer list-none py-2 text-left [&::-webkit-details-marker]:hidden">
                <span className="text-sm font-semibold text-[var(--foreground)]">{section.title}</span>
                <span className="mt-1 block text-xs leading-relaxed text-[var(--foreground-muted)] group-open:hidden">
                  {section.lead.length > 140 ? `${section.lead.slice(0, 137)}…` : section.lead}{" "}
                  <span className="font-medium text-[var(--accent)]">Open</span>
                </span>
                <span className="mt-1 hidden text-xs font-medium text-[var(--accent)] group-open:block">
                  Hide
                </span>
              </summary>
              <div className="pb-3 pl-0.5 pt-1">
                <p className="text-sm leading-relaxed text-[var(--foreground-muted)]">{section.lead}</p>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[var(--foreground-muted)]">
                  {bullets.map((b) => (
                    <li key={b} className="flex gap-2">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--foreground-subtle)]" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </details>
          );
        })}
      </div>
    </aside>
  );
}
