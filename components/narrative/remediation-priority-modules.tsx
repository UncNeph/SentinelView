import type { SimulationNarrative } from "@/types/narrative";

export function RemediationPriorityModules({
  items,
}: {
  items: SimulationNarrative["whatToPrioritize"];
}) {
  if (items.length === 0) {
    return (
      <p className="text-sm leading-relaxed text-[var(--foreground-muted)]">
        Add more graph detail to unlock prioritized remediation modules for this scenario.
      </p>
    );
  }

  return (
    <ol className="space-y-4">
      {items.map((item, index) => (
        <li
          key={`${item.title}-${index}`}
          className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-muted)]/80 px-4 py-4 shadow-[var(--shadow-xs)]"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
            Priority {index + 1}
          </p>
          <p className="mt-2 text-[0.9375rem] font-semibold leading-snug text-[var(--foreground)]">
            {item.title}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-[var(--foreground-muted)]">
            {item.guidance}
          </p>
        </li>
      ))}
    </ol>
  );
}
