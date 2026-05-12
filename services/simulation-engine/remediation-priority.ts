import type { RemediationPriority } from "@/types/simulation";

export function rankRemediations(
  items: readonly RemediationPriority[],
): RemediationPriority[] {
  return [...items]
    .sort((a, b) => {
      if (b.priorityScore !== a.priorityScore) {
        return b.priorityScore - a.priorityScore;
      }
      return a.title.localeCompare(b.title);
    })
    .map((item, index) => ({
      ...item,
      rank: index + 1,
    }));
}
