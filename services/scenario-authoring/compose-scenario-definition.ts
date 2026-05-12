import type {
  OperationalScenarioDefinition,
  OperationalStrainCategoryId,
} from "@/types/scenario-framework";

export type ScenarioDefinitionFragment = Partial<
  Omit<OperationalScenarioDefinition, "id" | "schemaVersion">
>;

function uniqueStrings(values: readonly string[]): string[] {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b));
}

function mergeApplicability(
  base: OperationalScenarioDefinition["applicability"],
  overlay?: OperationalScenarioDefinition["applicability"],
): OperationalScenarioDefinition["applicability"] {
  if (!overlay) return base;
  return {
    mode: overlay.mode,
    rules: [...overlay.rules],
  };
}

function mergeLeadership(
  base: OperationalScenarioDefinition["leadership"],
  overlay?: OperationalScenarioDefinition["leadership"],
): OperationalScenarioDefinition["leadership"] {
  if (!overlay) return base;
  return {
    headline: overlay.headline ?? base.headline,
    closing: overlay.closing ?? base.closing,
  };
}

function mergeImpact(
  base: OperationalScenarioDefinition["impact"],
  overlay?: OperationalScenarioDefinition["impact"],
): OperationalScenarioDefinition["impact"] {
  if (!overlay) return base;
  return {
    base: { ...base.base, ...overlay.base },
    stressFactorBase: overlay.stressFactorBase ?? base.stressFactorBase,
  };
}

function mergePropagation(
  base: OperationalScenarioDefinition["propagation"],
  overlay?: OperationalScenarioDefinition["propagation"],
): OperationalScenarioDefinition["propagation"] {
  if (!overlay) return base;
  return {
    profile: overlay.profile ?? base.profile,
    summary: overlay.summary ?? base.summary,
    engineHints: { ...base.engineHints, ...overlay.engineHints },
  };
}

function mergeBlast(
  base: OperationalScenarioDefinition["blastWeighting"],
  overlay?: OperationalScenarioDefinition["blastWeighting"],
): OperationalScenarioDefinition["blastWeighting"] {
  if (!overlay) return base;
  return {
    useEngineDefault: true,
    notes: overlay.notes?.length ? [...overlay.notes] : [...base.notes],
    additiveBias: overlay.additiveBias ?? base.additiveBias,
  };
}

function dedupeById<T extends { id: string }>(items: readonly T[]): T[] {
  const map = new Map<string, T>();
  for (const it of items) {
    map.set(it.id, it);
  }
  return [...map.values()].sort((a, b) => a.id.localeCompare(b.id));
}

function dedupeByTitle<T extends { title: string }>(items: readonly T[]): T[] {
  const map = new Map<string, T>();
  for (const it of items) {
    map.set(it.title, it);
  }
  return [...map.values()].sort((a, b) => a.title.localeCompare(b.title));
}

function renumberEscalation(
  stages: OperationalScenarioDefinition["escalationStages"],
): OperationalScenarioDefinition["escalationStages"] {
  const sorted = [...stages].sort((a, b) => a.order - b.order);
  return sorted.map((s, i) => ({ ...s, order: i + 1 }));
}

/**
 * Deterministic merge: later fragments override scalar fields; arrays concatenate then dedupe where ids exist.
 * Use to compose scenarios from reusable operational fragments without forking the engine.
 */
export function composeScenarioDefinition(
  base: OperationalScenarioDefinition,
  ...fragments: readonly ScenarioDefinitionFragment[]
): OperationalScenarioDefinition {
  let out: OperationalScenarioDefinition = { ...base };

  for (const frag of fragments) {
    out = {
      ...out,
      ...frag,
      id: base.id,
      schemaVersion: "1",
      applicability: mergeApplicability(out.applicability, frag.applicability),
      leadership: mergeLeadership(out.leadership, frag.leadership),
      impact: mergeImpact(out.impact, frag.impact),
      propagation: mergePropagation(out.propagation, frag.propagation),
      blastWeighting: mergeBlast(out.blastWeighting, frag.blastWeighting),
      originPoints: frag.originPoints?.length
        ? [...out.originPoints, ...frag.originPoints]
        : out.originPoints,
      escalationStages: frag.escalationStages?.length
        ? renumberEscalation([...out.escalationStages, ...frag.escalationStages])
        : out.escalationStages,
      operationalStrainCategories: frag.operationalStrainCategories?.length
        ? (uniqueStrings([
            ...out.operationalStrainCategories,
            ...frag.operationalStrainCategories,
          ]) as OperationalStrainCategoryId[])
        : out.operationalStrainCategories,
      resilienceModifiers: frag.resilienceModifiers?.length
        ? dedupeById([...out.resilienceModifiers, ...frag.resilienceModifiers])
        : out.resilienceModifiers,
      recoveryPathways: frag.recoveryPathways?.length
        ? dedupeById([...out.recoveryPathways, ...frag.recoveryPathways])
        : out.recoveryPathways,
      recoveryAssumptions: frag.recoveryAssumptions?.length
        ? dedupeById([...(out.recoveryAssumptions ?? []), ...frag.recoveryAssumptions])
        : out.recoveryAssumptions,
      mitigationOpportunities: frag.mitigationOpportunities?.length
        ? dedupeByTitle([...out.mitigationOpportunities, ...frag.mitigationOpportunities])
        : out.mitigationOpportunities,
      amplificationRules: frag.amplificationRules?.length
        ? dedupeById([...(out.amplificationRules ?? []), ...frag.amplificationRules])
        : out.amplificationRules,
      scoringHooks: frag.scoringHooks?.length
        ? dedupeById([...(out.scoringHooks ?? []), ...frag.scoringHooks])
        : out.scoringHooks,
      playbackCompatibility: frag.playbackCompatibility ?? out.playbackCompatibility,
    };
  }

  return out;
}
