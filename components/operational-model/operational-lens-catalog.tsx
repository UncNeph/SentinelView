"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";

import { useOperationalModelOptional } from "@/components/operational-model/operational-model-context";

import type {
  OperationalScenarioFocus,
} from "@/components/operational-model/operational-model-context";
import type { ScenarioLensEntry } from "@/types/operational-lens";

type OperationalLensCatalogContextValue = {
  catalog: Readonly<Record<string, ScenarioLensEntry>>;
};

const OperationalLensCatalogContext = createContext<OperationalLensCatalogContextValue | null>(
  null,
);

export function OperationalLensCatalogProvider({
  catalog,
  children,
}: {
  catalog: Readonly<Record<string, ScenarioLensEntry>>;
  children: ReactNode;
}) {
  const value = useMemo(() => ({ catalog }), [catalog]);
  return (
    <OperationalLensCatalogContext.Provider value={value}>
      {children}
    </OperationalLensCatalogContext.Provider>
  );
}

export function useOperationalLensCatalogOptional(): OperationalLensCatalogContextValue | null {
  return useContext(OperationalLensCatalogContext);
}

function lensFromFocus(focus: OperationalScenarioFocus): ScenarioLensEntry | null {
  const hasExtra =
    (focus.propagationNodeIds && focus.propagationNodeIds.length > 0) ||
    (focus.chainNodeIds && focus.chainNodeIds.length > 0) ||
    (focus.contextLines && focus.contextLines.length > 0);
  if (!hasExtra) return null;
  return {
    scenarioId: focus.scenarioId as ScenarioLensEntry["scenarioId"],
    propagationNodeIds: [...(focus.propagationNodeIds ?? [])].sort((a, b) =>
      a.localeCompare(b),
    ),
    chainNodeIds: [...(focus.chainNodeIds ?? [])].sort((a, b) => a.localeCompare(b)),
    weaknessKeys: [...(focus.weaknessKeys ?? [])],
    weaknessTitles: [],
    operationalStrainIndex: focus.operationalStrainIndex ?? 0,
    contextLines: [...(focus.contextLines ?? [])],
    layerContextLines: [],
  };
}

/**
 * Active scenario lens: catalog row for focused scenario, else optional fields embedded in focus (e.g. from Simulations).
 */
export function useOperationalLensActive(): {
  focus: OperationalScenarioFocus | null;
  lens: ScenarioLensEntry | null;
  highlightIds: ReadonlySet<string>;
} {
  const om = useOperationalModelOptional();
  const cat = useOperationalLensCatalogOptional();
  const focus = om?.focus ?? null;

  return useMemo(() => {
    if (!focus) {
      return { focus: null, lens: null, highlightIds: new Set<string>() };
    }
    const fromCatalog = cat?.catalog[focus.scenarioId] ?? null;
    const lens = fromCatalog ?? lensFromFocus(focus);
    const ids = new Set<string>();
    if (lens) {
      for (const id of lens.propagationNodeIds) ids.add(id);
      for (const id of lens.chainNodeIds) ids.add(id);
    }
    return { focus, lens, highlightIds: ids };
  }, [focus, cat?.catalog]);
}
