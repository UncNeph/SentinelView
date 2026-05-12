export type ExposureHighlightKey = "vendors" | "systems" | "privileged" | "compliance";

/** Map scenario category to exposure snapshot dimensions for subtle cross-highlighting. */
export function exposureKeysForScenarioCategory(
  category: string | undefined,
): readonly ExposureHighlightKey[] {
  if (category === "operational") return ["vendors"];
  if (category === "compliance") return ["compliance"];
  if (category === "security") return ["privileged", "systems"];
  return ["vendors", "systems", "privileged", "compliance"];
}
